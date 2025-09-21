export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'other';
  timestamp: Date;
  flagged?: boolean;
  severity?: 'mild' | 'offensive' | 'severe';
}

export interface FlaggedContent {
  id: string;
  type: 'chat' | 'email' | 'audio';
  content: string;
  context: string;
  severity: 'mild' | 'offensive' | 'severe';
  timestamp: Date;
  userId: string;
  reviewed: boolean;
  action?: 'warned' | 'ignored' | 'blocked' | 'deleted';
}

export interface EmailData {
  id: string;
  subject: string;
  body: string;
  sender: string;
  recipient: string;
  timestamp: Date;
}

export interface AudioData {
  id: string;
  transcript: string;
  duration: number;
  participants: string[];
  timestamp: Date;
}

export interface Analytics {
  totalFlagged: number;
  pendingReview: number;
  severeCount: number;
  offensiveCount: number;
  mildCount: number;
  repeatOffenders: Array<{
    userId: string;
    violations: number;
    lastViolation: Date;
  }>;
  trends: Array<{
    date: string;
    count: number;
    severity: 'mild' | 'offensive' | 'severe';
  }>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}