import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Eye, 
  Trash2, 
  Calendar,
  User,
  Download,
  Share2
} from 'lucide-react';

function HistoryPage({ user }) {
  const [savedAnalyses, setSavedAnalyses] = useState([]);
  const [filteredAnalyses, setFilteredAnalyses] = useState([]);
  const [searchResults, setSearchResults] = useState(null);

  useEffect(() => {
    // Load saved analyses for the current user
    const saved = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
    setSavedAnalyses(saved);
    
    // Check for search results
    const searchResultsData = localStorage.getItem('searchResults');
    const searchQuery = localStorage.getItem('searchQuery');
    
    if (searchResultsData && searchQuery) {
      const results = JSON.parse(searchResultsData);
      setSearchResults({ results, query: searchQuery });
      setFilteredAnalyses(results);
      // Clear search data after using it
      localStorage.removeItem('searchResults');
      localStorage.removeItem('searchQuery');
    } else {
      setFilteredAnalyses(saved);
      setSearchResults(null);
    }
  }, [user]);

  const deleteAnalysis = (id) => {
    const updated = savedAnalyses.filter(analysis => analysis.id !== id);
    setSavedAnalyses(updated);
    localStorage.setItem(`savedAnalyses_${user?.id}`, JSON.stringify(updated));
  };

  const viewAnalysisDetails = (analysis) => {
    // Create a modal or detailed view
    const detailsWindow = window.open('', '_blank', 'width=800,height=600');
    detailsWindow.document.write(`
      <html>
        <head>
          <title>Job Analysis Details</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
            .header { border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 20px; }
            .section { margin-bottom: 30px; }
            .skill-item { background: #f3f4f6; padding: 10px; margin: 5px 0; border-radius: 5px; }
            .resource-item { background: #ecfdf5; padding: 10px; margin: 5px 0; border-radius: 5px; }
            .question-item { background: #fef3c7; padding: 10px; margin: 5px 0; border-radius: 5px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Job Analysis Details</h1>
            <p><strong>Date:</strong> ${new Date(analysis.date).toLocaleDateString()}</p>
          </div>
          
          <div class="section">
            <h2>Job Description</h2>
            <p>${analysis.jobDescription}</p>
          </div>
          
          <div class="section">
            <h2>Summary</h2>
            <p>${analysis.analysis?.summary || 'No summary available'}</p>
          </div>
          
          <div class="section">
            <h2>Skills (${analysis.analysis?.skills?.length || 0})</h2>
            ${analysis.analysis?.skills?.map(skill => `
              <div class="skill-item">
                <strong>${skill.skill}</strong> - ${skill.importance} priority
                <br><small>${skill.category}</small>
              </div>
            `).join('') || '<p>No skills found</p>'}
          </div>
          
          <div class="section">
            <h2>Learning Resources (${analysis.analysis?.learning_resources?.length || 0})</h2>
            ${analysis.analysis?.learning_resources?.map(resource => `
              <div class="resource-item">
                <strong>${resource.title}</strong>
                <br><a href="${resource.url}" target="_blank">${resource.url}</a>
                <br><small>Type: ${resource.type} | Time: ${resource.estimated_time}</small>
              </div>
            `).join('') || '<p>No resources found</p>'}
          </div>
          
          <div class="section">
            <h2>Interview Questions (${analysis.analysis?.interview_questions?.length || 0})</h2>
            ${analysis.analysis?.interview_questions?.map((q, index) => `
              <div class="question-item">
                <strong>Q${index + 1}:</strong> ${q.question}
                <br><small>Type: ${q.type} | Difficulty: ${q.difficulty}</small>
              </div>
            `).join('') || '<p>No questions found</p>'}
          </div>
        </body>
      </html>
    `);
  };

  const exportToPDF = (analysis) => {
    // Simple text export (can be enhanced with proper PDF library)
    const content = `
JOB ANALYSIS REPORT
===================
Date: ${new Date(analysis.date).toLocaleDateString()}

JOB DESCRIPTION:
${analysis.jobDescription}

SUMMARY:
${analysis.analysis?.summary || 'No summary available'}

SKILLS (${analysis.analysis?.skills?.length || 0}):
${analysis.analysis?.skills?.map(skill => `• ${skill.skill} (${skill.importance} priority)`).join('\n') || 'No skills found'}

LEARNING RESOURCES (${analysis.analysis?.learning_resources?.length || 0}):
${analysis.analysis?.learning_resources?.map(resource => `• ${resource.title} - ${resource.url}`).join('\n') || 'No resources found'}

INTERVIEW QUESTIONS (${analysis.analysis?.interview_questions?.length || 0}):
${analysis.analysis?.interview_questions?.map((q, index) => `${index + 1}. ${q.question}`).join('\n') || 'No questions found'}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `job-analysis-${new Date(analysis.date).toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const shareAnalysis = (analysis) => {
    if (navigator.share) {
      navigator.share({
        title: 'Job Analysis Report',
        text: `Job Analysis Summary: ${analysis.analysis?.summary?.substring(0, 100)}...`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      const shareText = `Job Analysis Report\n\nSummary: ${analysis.analysis?.summary || 'No summary'}\nSkills: ${analysis.analysis?.skills?.length || 0}\nResources: ${analysis.analysis?.learning_resources?.length || 0}`;
      navigator.clipboard.writeText(shareText).then(() => {
        alert('Analysis details copied to clipboard!');
      });
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Analysis History</h1>
          <p className="text-lg text-gray-600">
            View your previous job analyses, {user?.name || 'Guest'}
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Search Results Header */}
          {searchResults && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h2 className="text-lg font-semibold text-blue-900 mb-2">
                Search Results for "{searchResults.query}"
              </h2>
              <p className="text-blue-700">
                Found {searchResults.results.length} matching analyses
              </p>
              <button
                onClick={() => {
                  setSearchResults(null);
                  setFilteredAnalyses(savedAnalyses);
                }}
                className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
              >
                Clear search and show all analyses
              </button>
            </div>
          )}

          {filteredAnalyses.length > 0 ? (
            <div className="space-y-4">
              {filteredAnalyses.map((saved) => (
                <div key={saved.id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Job Analysis
                        </h3>
                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                          {saved.analysis?.skills?.length || 0} skills
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {saved.jobDescription.substring(0, 150)}...
                      </p>
                      <div className="flex items-center text-xs text-gray-500">
                        <Calendar size={14} className="mr-1" />
                        {formatDate(saved.date)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => viewAnalysisDetails(saved)}
                        className="p-2 text-blue-600 hover:text-blue-800 transition-colors"
                        title="View Details"
                      >
                        <Eye size={20} />
                      </button>
                      <button 
                        onClick={() => exportToPDF(saved)}
                        className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                        title="Export PDF"
                      >
                        <Download size={20} />
                      </button>
                      <button 
                        onClick={() => shareAnalysis(saved)}
                        className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Share"
                      >
                        <Share2 size={20} />
                      </button>
                      <button 
                        onClick={() => deleteAnalysis(saved.id)}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                  
                  {/* Analysis Stats */}
                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="font-medium text-gray-900">{saved.analysis?.skills?.length || 0}</p>
                      <p className="text-gray-600">Skills</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="font-medium text-gray-900">{saved.analysis?.learning_resources?.length || 0}</p>
                      <p className="text-gray-600">Resources</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="font-medium text-gray-900">{saved.analysis?.interview_questions?.length || 0}</p>
                      <p className="text-gray-600">Questions</p>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <p className="font-medium text-gray-900">
                        {saved.analysis?.summary?.length > 0 ? 'Yes' : 'No'}
                      </p>
                      <p className="text-gray-600">Summary</p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => viewAnalysisDetails(saved)}
                        className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                      >
                        View Details
                      </button>
                      <button 
                        onClick={() => exportToPDF(saved)}
                        className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors"
                      >
                        Export PDF
                      </button>
                      <button 
                        onClick={() => shareAnalysis(saved)}
                        className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors"
                      >
                        Share
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText size={64} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                {searchResults ? 'No Search Results' : 'No Analysis History'}
              </h3>
              <p className="text-gray-500">
                {searchResults 
                  ? `No analyses found matching "${searchResults.query}". Try a different search term.`
                  : "You haven't analyzed any job descriptions yet. Go to the Home page to get started!"
                }
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HistoryPage; 