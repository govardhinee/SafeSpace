import { useCallback, useEffect, useState } from 'react';
import { Analytics, FlaggedContent } from '../types';
import { detectAbuse, detectAudioAbuse, detectEmailAbuse } from '../utils/abuseDetection';

export function useAbuseMonitoring() {
  const [flaggedContent, setFlaggedContent] = useState<FlaggedContent[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalFlagged: 0,
    pendingReview: 0,
    severeCount: 0,
    offensiveCount: 0,
    mildCount: 0,
    repeatOffenders: [],
    trends: []
  });

  const monitorChat = useCallback((content: string, userId: string): boolean => {
    const result = detectAbuse(content);
    
    if (result.flagged && result.severity) {
      const flagged: FlaggedContent = {
        id: Date.now().toString(),
        type: 'chat',
        content: result.snippet,
        context: `Chat message from user ${userId}`,
        severity: result.severity,
        timestamp: new Date(),
        userId,
        reviewed: false
      };
      
      setFlaggedContent(prev => [...prev, flagged]);
      return true;
    }
    
    return false;
  }, []);

  const monitorEmail = useCallback((subject: string, body: string, userId: string): boolean => {
    const result = detectEmailAbuse(subject, body);
    
    if (result.flagged && result.severity) {
      const flagged: FlaggedContent = {
        id: Date.now().toString(),
        type: 'email',
        content: result.snippet,
        context: `Email: "${subject.substring(0, 30)}..."`,
        severity: result.severity,
        timestamp: new Date(),
        userId,
        reviewed: false
      };
      
      setFlaggedContent(prev => [...prev, flagged]);
      return true;
    }
    
    return false;
  }, []);

  const monitorAudio = useCallback((transcript: string, userId: string): boolean => {
    const result = detectAudioAbuse(transcript);
    
    if (result.flagged && result.severity) {
      const flagged: FlaggedContent = {
        id: Date.now().toString(),
        type: 'audio',
        content: result.snippet,
        context: `Audio conversation transcript`,
        severity: result.severity,
        timestamp: new Date(),
        userId,
        reviewed: false
      };
      
      setFlaggedContent(prev => [...prev, flagged]);
      return true;
    }
    
    return false;
  }, []);

  const reviewContent = useCallback((id: string, action: 'warned' | 'ignored' | 'blocked' | 'deleted') => {
    setFlaggedContent(prev => 
      prev.map(item => 
        item.id === id 
          ? { ...item, reviewed: true, action }
          : item
      )
    );
  }, []);

  // Update analytics whenever flagged content changes
  useEffect(() => {
    const pending = flaggedContent.filter(item => !item.reviewed);
    const severe = flaggedContent.filter(item => item.severity === 'severe');
    const offensive = flaggedContent.filter(item => item.severity === 'offensive');
    const mild = flaggedContent.filter(item => item.severity === 'mild');

    // Calculate repeat offenders
    const userViolations = flaggedContent.reduce((acc, item) => {
      acc[item.userId] = (acc[item.userId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const repeatOffenders = Object.entries(userViolations)
      .filter(([_, count]) => count > 1)
      .map(([userId, violations]) => ({
        userId,
        violations,
        lastViolation: new Date()
      }))
      .sort((a, b) => b.violations - a.violations);

    // Generate trend data (last 7 days)
    const trends = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dayCount = flaggedContent.filter(item => 
        item.timestamp.toDateString() === date.toDateString()
      ).length;
      
      return {
        date: date.toISOString().split('T')[0],
        count: dayCount,
        severity: 'mild' as const
      };
    }).reverse();

    setAnalytics({
      totalFlagged: flaggedContent.length,
      pendingReview: pending.length,
      severeCount: severe.length,
      offensiveCount: offensive.length,
      mildCount: mild.length,
      repeatOffenders,
      trends
    });
  }, [flaggedContent]);

  return {
    flaggedContent,
    analytics,
    monitorChat,
    monitorEmail,
    monitorAudio,
    reviewContent
  };
}