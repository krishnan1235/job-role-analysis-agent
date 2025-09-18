import React, { useState, useEffect } from 'react';
import { analyzeJob as analyzeJobAPI } from '../utils/api';
import { 
  Search, 
  BookOpen, 
  MessageSquare, 
  Target, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  ExternalLink,
  Star,
  FileText,
  Save,
  Share2,
  Download,
  Filter,
  SortAsc,
  Eye,
  Bookmark
} from 'lucide-react';

function HomePage({ user, globalAnalysisState, updateGlobalAnalysisState }) {
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  
  // Use global state instead of local state
  const { jobDescription, analysis, loading, error } = globalAnalysisState;

  useEffect(() => {
    // Load saved analyses for the current user
    const saved = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
    setSavedAnalyses(saved);
  }, [user]);

  // Helper functions for styling
  const getTypeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'technical': return 'text-blue-600 bg-blue-100';
      case 'behavioral': return 'text-green-600 bg-green-100';
      case 'situational': return 'text-purple-600 bg-purple-100';
      case 'company': return 'text-orange-600 bg-orange-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const saveAnalysis = () => {
    if (!analysis) return;
    
    const analysisToSave = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      jobDescription: jobDescription.substring(0, 200) + '...',
      analysis: analysis
    };
    
    const saved = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
    saved.unshift(analysisToSave);
    localStorage.setItem(`savedAnalyses_${user?.id}`, JSON.stringify(saved.slice(0, 10)));
    setSavedAnalyses(saved.slice(0, 10));
  };


  const analyzeJob = async () => {
    if (!jobDescription.trim()) {
      updateGlobalAnalysisState({ error: 'Please enter a job description' });
      return;
    }

    // Clear previous results and start new analysis
    updateGlobalAnalysisState({ 
      loading: true, 
      error: '', 
      analysis: null 
    });

    try {
      const access_token = localStorage.getItem('access_token');
      if (!access_token) {
        // Check if user is in offline demo mode
        if (user?.name?.includes('(Offline)')) {
          updateGlobalAnalysisState({ 
            loading: false
          });
          showNotification('Please log in to access job analysis features.', 'error');
        } else {
          updateGlobalAnalysisState({ 
            loading: false
          });
          showNotification('Please log in to analyze job descriptions', 'error');
          return;
        }
      } else {
        try {
          const response = await analyzeJobAPI(jobDescription);
          console.log('API Response:', response);
          updateGlobalAnalysisState({ 
            analysis: response,
            loading: false
          });
          showNotification('Job analysis completed successfully!', 'success');
          
          // Save to localStorage immediately after successful API response
          if (response) {
            saveAnalysis();
          }
          
        } catch (apiError) {
          // If API call fails due to authentication, try to handle gracefully
          if (apiError.message.includes('Invalid authentication credentials')) {
            // Clear invalid token and show error
            localStorage.removeItem('access_token');
            updateGlobalAnalysisState({ 
              loading: false
            });
            showNotification('Session expired. Please refresh the page and log in again.', 'error');
            return;
          }
          throw apiError; // Re-throw other errors
        }
      }
      
      
    } catch (err) {
      console.error('API Error:', err);
      updateGlobalAnalysisState({ 
        loading: false
      });
      showNotification(err.message || 'Failed to analyze job description', 'error');
    }
  };

  const showNotification = (message, type = 'info') => {
    console.log(`Attempting to show notification: ${type} - ${message}`);
    
    // Simple alert fallback for immediate testing
    alert(`${type.toUpperCase()}: ${message}`);
    
    try {
      // Remove any existing notifications first
      const existingNotifications = document.querySelectorAll('.notification-toast');
      existingNotifications.forEach(notif => notif.remove());

      // Create notification element with inline styles for reliability
      const notification = document.createElement('div');
      notification.className = 'notification-toast';
      notification.style.cssText = `
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 9999;
        padding: 16px;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        border: 1px solid;
        transition: all 0.3s ease;
        transform: translateX(100%);
        max-width: 320px;
        font-family: system-ui, -apple-system, sans-serif;
        ${type === 'success' ? 'background-color: #10b981; color: white; border-color: #059669;' : 
          type === 'error' ? 'background-color: #ef4444; color: white; border-color: #dc2626;' : 
          'background-color: #3b82f6; color: white; border-color: #2563eb;'}
      `;
      
      // Add content with inline styles
      const icon = type === 'success' ? '✓' : type === 'error' ? '✗' : 'ℹ';
      notification.innerHTML = `
        <div style="display: flex; align-items: center;">
          <span style="font-size: 18px; margin-right: 8px;">${icon}</span>
          <span style="font-size: 14px; font-weight: 500;">${message}</span>
        </div>
      `;
      
      document.body.appendChild(notification);
      console.log('Notification element added to DOM');
      
      // Animate in with timeout instead of requestAnimationFrame
      setTimeout(() => {
        notification.style.transform = 'translateX(0)';
        console.log('Notification animated in');
      }, 50);
      
      // Remove after 4 seconds
      setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
            console.log('Notification removed from DOM');
          }
        }, 300);
      }, 4000);
      
    } catch (error) {
      console.error('Notification DOM error:', error);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header with User Welcome */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Job Description Analyzer Agent
          </h1>
          <p className="text-lg text-gray-600">
            Welcome back, {user?.name || 'Guest'}! Ready to analyze your next job opportunity?
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <FileText size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Analyses</p>
                <p className="text-2xl font-bold text-gray-900">{savedAnalyses.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600">
                <CheckCircle size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Skills Found</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analysis?.skills?.length || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                <BookOpen size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Resources</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analysis?.learning_resources?.length || 0}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-orange-100 text-orange-600">
                <MessageSquare size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Questions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analysis?.interview_questions?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Input Section */}
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paste Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => updateGlobalAnalysisState({ jobDescription: e.target.value })}
              placeholder="Paste the job description here..."
              className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={analyzeJob}
              disabled={loading || !jobDescription.trim()}
              data-analyzing={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin mr-2" size={20} />
                  Analyzing...
                </>
              ) : (
                <>
                  <Search className="mr-2" size={20} />
                  Analyze Job Description
                </>
              )}
            </button>
            <button 
              onClick={saveAnalysis}
              disabled={!analysis}
              className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 transition duration-200"
              title="Save Analysis"
            >
              <Save size={20} />
            </button>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <AlertCircle className="text-red-500 mr-2" size={20} />
              <span className="text-red-700">{error}</span>
            </div>
          )}
        </div>

        {/* Results Section */}
        {analysis && (
          <div className="mt-8 space-y-6">
            {/* Summary */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900 flex items-center">
                  <FileText className="mr-2" size={24} />
                  Job Summary
                </h2>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Share2 size={16} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Download size={16} />
                  </button>
                </div>
              </div>
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </div>

            {/* Skills */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900 flex items-center">
                  <Target className="mr-2" size={24} />
                  Required Skills ({analysis.skills?.length || 0})
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {analysis.skills?.map((skill, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-gray-900">{skill.skill}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        skill.importance === 'high' ? 'bg-red-100 text-red-800' :
                        skill.importance === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {skill.importance}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{skill.description}</p>
                    <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {skill.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Learning Resources */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900 flex items-center">
                  <BookOpen className="mr-2" size={24} />
                  Learning Resources ({analysis.learning_resources?.length || 0})
                </h2>
              </div>
              <div className="space-y-4">
                {analysis.learning_resources?.map((resource, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 mb-2">{resource.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">{resource.learning_path}</p>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {resource.skills_covered?.map((skill, skillIndex) => (
                            <span key={skillIndex} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>⏱️ {resource.estimated_time}</span>
                          <span>📊 Score: {resource.relevance_score}/10</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            resource.priority === 'high' ? 'bg-red-100 text-red-700' :
                            resource.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {resource.priority} priority
                          </span>
                        </div>
                      </div>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-4 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                      >
                        Visit
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interview Questions */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-semibold text-gray-900 flex items-center">
                  <MessageSquare className="mr-2" size={24} />
                  Interview Questions ({analysis.interview_questions?.length || 0} total)
                </h2>
                <div className="flex gap-2">
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Filter size={16} />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <SortAsc size={16} />
                  </button>
                </div>
              </div>
              
              {analysis.interview_questions && analysis.interview_questions.length > 0 ? (
                <>
                  <div className="space-y-6">
                    {analysis.interview_questions.map((question, index) => (
                      <div key={index} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
                        {/* Question Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-sm font-medium text-gray-500">Q{index + 1}</span>
                              {question.common_at_company && (
                                <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium">
                                  🏢 Common at Company
                                </span>
                              )}
                            </div>
                            <h3 className="font-semibold text-gray-900 text-lg mb-3">{question.question}</h3>
                            
                            {/* Question Tags */}
                            <div className="flex flex-wrap gap-2 mb-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(question.type)}`}>
                                📋 {question.type}
                              </span>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                                ⚡ {question.difficulty}
                              </span>
                              <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                                🎯 {question.category}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Follow-up Question */}
                        {question.follow_up && (
                          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-4">
                            <h4 className="font-medium text-blue-900 mb-2">🔍 Follow-up Question:</h4>
                            <p className="text-blue-800 text-sm">{question.follow_up}</p>
                          </div>
                        )}

                        {/* Answer Tips */}
                        {question.tips && (
                          <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
                            <h4 className="font-medium text-green-900 mb-2">💡 Answer Tips:</h4>
                            <p className="text-green-800 text-sm">{question.tips}</p>
                          </div>
                        )}

                        {/* Study Topics */}
                        {question.study_topics && question.study_topics.length > 0 && (
                          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                            <h4 className="font-medium text-yellow-900 mb-2">📚 Study Topics:</h4>
                            <div className="flex flex-wrap gap-2">
                              {question.study_topics.map((topic, topicIndex) => (
                                <span key={topicIndex} className="px-2 py-1 bg-yellow-200 text-yellow-800 text-xs rounded font-medium">
                                  {topic}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Question Summary */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900 mb-2">📊 Question Breakdown:</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <div className="font-semibold text-blue-600">
                          {analysis.interview_questions?.filter(q => q.type === 'technical').length || 0}
                        </div>
                        <div className="text-gray-600">Technical</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-green-600">
                          {analysis.interview_questions?.filter(q => q.type === 'behavioral').length || 0}
                        </div>
                        <div className="text-gray-600">Behavioral</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-purple-600">
                          {analysis.interview_questions?.filter(q => q.type === 'situational').length || 0}
                        </div>
                        <div className="text-gray-600">Situational</div>
                      </div>
                      <div className="text-center">
                        <div className="font-semibold text-orange-600">
                          {analysis.interview_questions?.filter(q => q.type === 'company').length || 0}
                        </div>
                        <div className="text-gray-600">Company</div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <MessageSquare className="mx-auto mb-4 text-gray-300" size={48} />
                  <p>No interview questions generated. This might be due to API rate limits or an error in processing.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;