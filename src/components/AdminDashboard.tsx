import {
    AlertCircle,
    AlertTriangle,
    Ban,
    CheckCircle,
    Clock,
    Eye,
    Shield,
    Trash2,
    Users
} from 'lucide-react';
import { useState } from 'react';
import { Analytics, FlaggedContent } from '../types';

interface AdminDashboardProps {
  flaggedContent: FlaggedContent[];
  analytics: Analytics;
  onReviewContent: (id: string, action: 'warned' | 'ignored' | 'blocked' | 'deleted') => void;
}

export function AdminDashboard({ flaggedContent, analytics, onReviewContent }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'review' | 'analytics'>('review');
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'severe' | 'offensive' | 'mild'>('all');

  const pendingContent = flaggedContent.filter(item => !item.reviewed);
  const filteredContent = selectedSeverity === 'all' 
    ? pendingContent 
    : pendingContent.filter(item => item.severity === selectedSeverity);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'severe': return 'text-red-600 bg-red-100';
      case 'offensive': return 'text-orange-600 bg-orange-100';
      case 'mild': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'chat': return '💬';
      case 'email': return '📧';
      case 'audio': return '🎵';
      default: return '❓';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">Admin Dashboard</h2>
              <p className="text-sm text-gray-500">Content moderation center</p>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('review')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'review'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Review Queue
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'analytics'
                  ? 'bg-white text-gray-800 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Analytics
            </button>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="p-6 border-b">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{analytics.pendingReview}</div>
            <div className="text-sm text-gray-500">Pending Review</div>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{analytics.severeCount}</div>
            <div className="text-sm text-gray-500">Severe Cases</div>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <AlertCircle className="w-6 h-6 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{analytics.totalFlagged}</div>
            <div className="text-sm text-gray-500">Total Flagged</div>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-2xl font-bold text-gray-800">{analytics.repeatOffenders.length}</div>
            <div className="text-sm text-gray-500">Repeat Offenders</div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 p-6 overflow-hidden">
        {activeTab === 'review' ? (
          <div className="h-full flex flex-col">
            {/* Filters */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-sm font-medium text-gray-700">Filter by severity:</span>
              {['all', 'severe', 'offensive', 'mild'].map(severity => (
                <button
                  key={severity}
                  onClick={() => setSelectedSeverity(severity as any)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedSeverity === severity
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  {severity !== 'all' && (
                    <span className="ml-1 text-xs">
                      ({severity === 'severe' ? analytics.severeCount : 
                        severity === 'offensive' ? analytics.offensiveCount : 
                        analytics.mildCount})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Flagged Content List */}
            <div className="flex-1 overflow-y-auto space-y-4">
              {filteredContent.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-800 mb-2">All Clear!</h3>
                  <p className="text-gray-500">No pending content to review</p>
                </div>
              ) : (
                filteredContent.map(item => (
                  <div key={item.id} className="bg-gray-50 rounded-lg p-4 border-l-4 border-gray-300">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lg">{getTypeIcon(item.type)}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(item.severity)}`}>
                            {item.severity.toUpperCase()}
                          </span>
                          <span className="text-sm text-gray-500">{item.context}</span>
                        </div>
                        
                        <div className="bg-white p-3 rounded border mb-3">
                          <p className="text-gray-800">{item.content}</p>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>User: {item.userId}</span>
                          <span>Time: {item.timestamp.toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => onReviewContent(item.id, 'ignored')}
                          className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
                          title="Ignore"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onReviewContent(item.id, 'warned')}
                          className="p-2 text-yellow-600 hover:text-yellow-800 hover:bg-yellow-100 rounded-lg transition-colors"
                          title="Warn User"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onReviewContent(item.id, 'blocked')}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-lg transition-colors"
                          title="Block User"
                        >
                          <Ban className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onReviewContent(item.id, 'deleted')}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete Content"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          /* Analytics Tab */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Severity Distribution */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-4">Severity Distribution</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Severe</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-red-500 rounded-full"
                          style={{ width: `${(analytics.severeCount / Math.max(analytics.totalFlagged, 1)) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{analytics.severeCount}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Offensive</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-orange-500 rounded-full"
                          style={{ width: `${(analytics.offensiveCount / Math.max(analytics.totalFlagged, 1)) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{analytics.offensiveCount}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Mild</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div 
                          className="h-full bg-yellow-500 rounded-full"
                          style={{ width: `${(analytics.mildCount / Math.max(analytics.totalFlagged, 1)) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium">{analytics.mildCount}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Repeat Offenders */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-4">Top Repeat Offenders</h3>
                <div className="space-y-2">
                  {analytics.repeatOffenders.slice(0, 5).map((offender, index) => (
                    <div key={offender.userId} className="flex items-center justify-between py-2">
                      <span className="text-sm text-gray-600">User {offender.userId}</span>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded">
                          {offender.violations} violations
                        </span>
                      </div>
                    </div>
                  ))}
                  {analytics.repeatOffenders.length === 0 && (
                    <p className="text-sm text-gray-400 text-center py-4">No repeat offenders</p>
                  )}
                </div>
              </div>
            </div>

            {/* Trends Chart */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-800 mb-4">7-Day Trend</h3>
              <div className="h-32 flex items-end justify-between gap-2">
                {analytics.trends.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div 
                      className="w-full bg-blue-500 rounded-t mb-2"
                      style={{ 
                        height: `${Math.max((day.count / Math.max(...analytics.trends.map(d => d.count), 1)) * 80, 4)}px` 
                      }}
                    ></div>
                    <span className="text-xs text-gray-500">
                      {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}