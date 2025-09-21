import { AlertTriangle, CheckCircle, Mail, Send } from 'lucide-react';
import { useState } from 'react';

interface EmailMonitorProps {
  onEmailAnalyzed: (subject: string, body: string) => void;
}

export function EmailMonitor({ onEmailAnalyzed }: EmailMonitorProps) {
  const [emailData, setEmailData] = useState({
    to: '',
    subject: '',
    body: ''
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<{
    flagged: boolean;
    severity?: string;
    timestamp: Date;
  } | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setEmailData(prev => ({ ...prev, [field]: value }));
    
    // Real-time analysis as user types
    if (field === 'subject' || field === 'body') {
      setIsAnalyzing(true);
      setTimeout(() => {
        const flagged = onEmailAnalyzed(
          field === 'subject' ? value : emailData.subject,
          field === 'body' ? value : emailData.body
        );
        setLastAnalysis({
          flagged: Boolean(flagged),
          severity: flagged ? 'moderate' : undefined,
          timestamp: new Date()
        });
        setIsAnalyzing(false);
      }, 500);
    }
  };

  const handleSend = () => {
    if (emailData.subject || emailData.body) {
      onEmailAnalyzed(emailData.subject, emailData.body);
      setEmailData({ to: '', subject: '', body: '' });
      setLastAnalysis(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
            <Mail className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Email Protection</h2>
            <p className="text-sm text-gray-500">Real-time harassment detection</p>
          </div>
        </div>
        
        {isAnalyzing && (
          <div className="flex items-center gap-2 text-sm text-amber-600">
            <div className="w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
            <span>Analyzing...</span>
          </div>
        )}
      </div>

      {/* Email Form */}
      <div className="flex-1 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">To:</label>
          <input
            type="email"
            value={emailData.to}
            onChange={(e) => handleInputChange('to', e.target.value)}
            placeholder="recipient@example.com"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Subject:</label>
          <input
            type="text"
            value={emailData.subject}
            onChange={(e) => handleInputChange('subject', e.target.value)}
            placeholder="Email subject"
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 mb-2">Message:</label>
          <textarea
            value={emailData.body}
            onChange={(e) => handleInputChange('body', e.target.value)}
            placeholder="Compose your email message..."
            className="w-full h-48 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          />
        </div>

        {/* Analysis Status */}
        {lastAnalysis && (
          <div className={`p-3 rounded-lg border ${
            lastAnalysis.flagged 
              ? 'bg-red-50 border-red-200' 
              : 'bg-green-50 border-green-200'
          }`}>
            <div className="flex items-center gap-2">
              {lastAnalysis.flagged ? (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              ) : (
                <CheckCircle className="w-4 h-4 text-green-500" />
              )}
              <span className={`text-sm font-medium ${
                lastAnalysis.flagged ? 'text-red-700' : 'text-green-700'
              }`}>
                {lastAnalysis.flagged 
                  ? 'Potential harassment detected'
                  : 'Content appears safe'
                }
              </span>
            </div>
            {lastAnalysis.flagged && (
              <p className="text-xs text-red-600 mt-1">
                Admin has been notified for review
              </p>
            )}
          </div>
        )}
      </div>

      {/* Send Button */}
      <div className="pt-4 border-t">
        <button
          onClick={handleSend}
          disabled={!emailData.subject && !emailData.body}
          className="w-full bg-indigo-500 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          Send Email
        </button>
      </div>
    </div>
  );
}