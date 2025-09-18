import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  CheckCircle, 
  BookOpen, 
  MessageSquare,
  User,
  Target,
  Award,
  Clock,
  Briefcase,
  Star
} from 'lucide-react';

function AnalyticsPage({ user }) {
  const [analytics, setAnalytics] = useState({
    totalAnalyses: 0,
    skillsAnalyzed: 0,
    resourcesFound: 0,
    questionsGenerated: 0,
    topSkills: [],
    skillCategories: {},
    recentActivity: [],
    avgSkillsPerJob: 0,
    avgResourcesPerJob: 0,
    avgQuestionsPerJob: 0
  });

  useEffect(() => {
    // Load user-specific analytics
    const savedAnalyses = JSON.parse(localStorage.getItem(`savedAnalyses_${user?.id}`) || '[]');
    
    console.log('Analytics Debug - Saved Analyses:', savedAnalyses);
    console.log('Analytics Debug - User ID:', user?.id);
    
    // Calculate analytics
    const totalAnalyses = savedAnalyses.length;
    
    let skillsAnalyzed = 0;
    let resourcesFound = 0;
    let questionsGenerated = 0;
    const skillCategories = {};
    const recentActivity = [];
    
    savedAnalyses.forEach((analysis, index) => {
      if (analysis.analysis) {
        if (analysis.analysis.skills) {
          skillsAnalyzed += analysis.analysis.skills.length;
          // Count skill categories
          analysis.analysis.skills.forEach(skill => {
            const category = skill.category || 'other';
            skillCategories[category] = (skillCategories[category] || 0) + 1;
          });
        }
        if (analysis.analysis.learning_resources) {
          resourcesFound += analysis.analysis.learning_resources.length;
        }
        if (analysis.analysis.interview_questions) {
          questionsGenerated += analysis.analysis.interview_questions.length;
        }
        
        // Track recent activity (last 5 analyses)
        if (index < 5) {
          recentActivity.push({
            date: new Date(analysis.date).toLocaleDateString(),
            skillsCount: analysis.analysis.skills?.length || 0,
            resourcesCount: analysis.analysis.learning_resources?.length || 0,
            questionsCount: analysis.analysis.interview_questions?.length || 0
          });
        }
      }
    });

    // Calculate top skills
    const skillCounts = {};
    savedAnalyses.forEach(analysis => {
      if (analysis.analysis?.skills) {
        analysis.analysis.skills.forEach(skill => {
          const skillName = skill.skill || skill.name || skill;
          if (skillName) {
            skillCounts[skillName] = (skillCounts[skillName] || 0) + 1;
          }
        });
      }
    });

    const topSkills = Object.entries(skillCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([skill, count]) => ({ skill, count }));

    setAnalytics({
      totalAnalyses,
      skillsAnalyzed,
      resourcesFound,
      questionsGenerated,
      topSkills,
      skillCategories,
      recentActivity,
      avgSkillsPerJob: totalAnalyses > 0 ? Math.round(skillsAnalyzed / totalAnalyses) : 0,
      avgResourcesPerJob: totalAnalyses > 0 ? Math.round(resourcesFound / totalAnalyses) : 0,
      avgQuestionsPerJob: totalAnalyses > 0 ? Math.round(questionsGenerated / totalAnalyses) : 0
    });
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Job Analysis Dashboard</h1>
          <p className="text-lg text-gray-600">
            Track your career preparation progress, {user?.name || 'Guest'}
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <TrendingUp size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Analyses</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.totalAnalyses}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100 text-green-600">
                  <CheckCircle size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Skills Analyzed</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.skillsAnalyzed}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-100 text-purple-600">
                  <BookOpen size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Resources Found</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.resourcesFound}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-orange-100 text-orange-600">
                  <MessageSquare size={24} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Questions Generated</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.questionsGenerated}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts and Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Skills by Frequency</h3>
              <div className="space-y-3">
                {analytics.topSkills.map((skill, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{skill.skill}</span>
                    <div className="flex items-center">
                      <div className="w-32 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{width: `${(skill.count / analytics.totalAnalyses) * 100}%`}}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{skill.count}</span>
                    </div>
                  </div>
                ))}
                {analytics.topSkills.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No skills analyzed yet</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Skill Categories</h3>
              <div className="space-y-3">
                {Object.entries(analytics.skillCategories).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 capitalize">{category}</span>
                    <div className="flex items-center">
                      <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full" 
                          style={{width: `${(count / analytics.skillsAnalyzed) * 100}%`}}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{count}</span>
                    </div>
                  </div>
                ))}
                {Object.keys(analytics.skillCategories).length === 0 && (
                  <p className="text-gray-500 text-center py-4">No skill categories yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Job Analysis Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Briefcase className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">Analysis Averages</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Skills per Job</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics.avgSkillsPerJob}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Resources per Job</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics.avgResourcesPerJob}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Questions per Job</span>
                  <span className="text-sm font-medium text-gray-900">
                    {analytics.avgQuestionsPerJob}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Clock className="h-8 w-8 text-green-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              </div>
              <div className="space-y-2">
                {analytics.recentActivity.map((activity, index) => (
                  <div key={index} className="flex justify-between items-center py-1">
                    <span className="text-xs text-gray-600">{activity.date}</span>
                    <div className="flex space-x-2 text-xs">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {activity.skillsCount}S
                      </span>
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                        {activity.resourcesCount}R
                      </span>
                      <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded">
                        {activity.questionsCount}Q
                      </span>
                    </div>
                  </div>
                ))}
                {analytics.recentActivity.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent activity</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center mb-4">
                <Star className="h-8 w-8 text-purple-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">Career Milestones</h3>
              </div>
              <div className="space-y-2">
                {analytics.totalAnalyses >= 1 && (
                  <div className="flex items-center text-sm">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    <span className="text-gray-700">Job Hunter</span>
                  </div>
                )}
                {analytics.totalAnalyses >= 5 && (
                  <div className="flex items-center text-sm">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    <span className="text-gray-700">Career Explorer</span>
                  </div>
                )}
                {analytics.skillsAnalyzed >= 25 && (
                  <div className="flex items-center text-sm">
                    <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                    <span className="text-gray-700">Skill Collector</span>
                  </div>
                )}
                {analytics.resourcesFound >= 20 && (
                  <div className="flex items-center text-sm">
                    <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    <span className="text-gray-700">Learning Enthusiast</span>
                  </div>
                )}
                {analytics.totalAnalyses >= 10 && (
                  <div className="flex items-center text-sm">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                    <span className="text-gray-700">Analysis Expert</span>
                  </div>
                )}
                {analytics.totalAnalyses === 0 && (
                  <p className="text-gray-500 text-sm">Analyze your first job to start earning milestones!</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage; 