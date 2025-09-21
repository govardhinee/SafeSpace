import { Mail, MessageSquare, Shield, Volume2 } from 'lucide-react';
import { useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AudioMonitor } from './components/AudioMonitor';
import { ChatInterface } from './components/ChatInterface';
import { EmailMonitor } from './components/EmailMonitor';
import { useAbuseMonitoring } from './hooks/useAbuseMonitoring';
import { Message } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'email' | 'audio' | 'admin'>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const { flaggedContent, analytics, monitorChat, monitorEmail, monitorAudio, reviewContent } = useAbuseMonitoring();

  const handleMessageSent = (content: string, sender: 'user' | 'other') => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender,
      timestamp: new Date()
    };

    // Invisible AI monitoring
    const userId = sender === 'user' ? 'user1' : 'user2';
    const flagged = monitorChat(content, userId);
    
    if (flagged) {
      newMessage.flagged = true;
    }

    setMessages(prev => [...prev, newMessage]);
  };

  const handleEmailAnalyzed = (subject: string, body: string) => {
    return monitorEmail(subject, body, 'user1');
  };

  const handleAudioAnalyzed = (transcript: string) => {
    return monitorAudio(transcript, 'user1');
  };

  const tabs = [
    { id: 'chat' as const, label: 'Chat', icon: MessageSquare, color: 'blue' },
    { id: 'email' as const, label: 'Email', icon: Mail, color: 'indigo' },
    { id: 'audio' as const, label: 'Audio', icon: Volume2, color: 'purple' },
    { id: 'admin' as const, label: 'Admin', icon: Shield, color: 'red' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">SafeSpace AI</h1>
                <p className="text-xs text-gray-500">Real-Time Abuse Detection</p>
              </div>
            </div>

            <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? `bg-${tab.color}-500 text-white shadow-md`
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-200'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  {tab.id === 'admin' && analytics.pendingReview > 0 && (
                    <span className="ml-1 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                      {analytics.pendingReview}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="h-[calc(100vh-8rem)]">
          {activeTab === 'chat' && (
            <ChatInterface
              onMessageSent={handleMessageSent}
              messages={messages}
            />
          )}
          
          {activeTab === 'email' && (
            <EmailMonitor
              onEmailAnalyzed={handleEmailAnalyzed}
            />
          )}
          
          {activeTab === 'audio' && (
            <AudioMonitor
              onAudioAnalyzed={handleAudioAnalyzed}
            />
          )}
          
          {activeTab === 'admin' && (
            <AdminDashboard
              flaggedContent={flaggedContent}
              analytics={analytics}
              onReviewContent={reviewContent}
            />
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-3">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-gray-600">AI Protection Active</span>
        </div>
      </div>
    </div>
  );
}

export default App;