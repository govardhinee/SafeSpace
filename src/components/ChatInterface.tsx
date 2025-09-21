import { Send, User, UserCheck } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Message } from '../types';

interface ChatInterfaceProps {
  onMessageSent: (content: string, sender: 'user' | 'other') => void;
  messages: Message[];
}

export function ChatInterface({ onMessageSent, messages }: ChatInterfaceProps) {
  const [userMessage, setUserMessage] = useState('');
  const [otherMessage, setOtherMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (sender: 'user' | 'other') => {
    const message = sender === 'user' ? userMessage : otherMessage;
    if (message.trim()) {
      onMessageSent(message.trim(), sender);
      if (sender === 'user') {
        setUserMessage('');
      } else {
        setOtherMessage('');
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, sender: 'user' | 'other') => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(sender);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Chat Header */}
      <div className="bg-white shadow-sm border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">SafeSpace Chat</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span>Protected Conversation</span>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
            </div>
            <p className="text-gray-500">Start a conversation...</p>
            <p className="text-sm text-gray-400 mt-2">AI monitoring is active but invisible</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                  message.sender === 'user'
                    ? 'bg-blue-500 text-white rounded-br-md'
                    : 'bg-white text-gray-800 rounded-bl-md border'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
                <p className={`text-xs mt-2 ${
                  message.sender === 'user' ? 'text-blue-100' : 'text-gray-400'
                }`}>
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Areas */}
      <div className="bg-white border-t p-4 space-y-3">
        {/* User Input */}
        <div className="flex items-end gap-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex-1 flex gap-2">
            <textarea
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, 'user')}
              placeholder="Type your message..."
              className="flex-1 resize-none border border-gray-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32"
              rows={1}
            />
            <button
              onClick={() => handleSendMessage('user')}
              disabled={!userMessage.trim()}
              className="flex-shrink-0 w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Other User Input */}
        <div className="flex items-end gap-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center">
              <UserCheck className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex-1 flex gap-2">
            <textarea
              value={otherMessage}
              onChange={(e) => setOtherMessage(e.target.value)}
              onKeyPress={(e) => handleKeyPress(e, 'other')}
              placeholder="Other person's message..."
              className="flex-1 resize-none border border-gray-200 rounded-2xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:border-transparent max-h-32"
              rows={1}
            />
            <button
              onClick={() => handleSendMessage('other')}
              disabled={!otherMessage.trim()}
              className="flex-shrink-0 w-10 h-10 bg-gray-500 text-white rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-600 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}