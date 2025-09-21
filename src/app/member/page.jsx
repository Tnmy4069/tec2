'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import { redirect } from 'next/navigation';

export default function MemberDashboard() {
  const { user, loading, checkPermission } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teamInfo, setTeamInfo] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'MEMBER')) {
      redirect('/login');
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== 'MEMBER') {
    return null;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-red-500">TEC Portal</h1>
              <span className="text-gray-300">|</span>
              <span className="text-white">Member Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-300">Welcome, {user.name}</span>
              <button 
                onClick={() => {
                  document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                  window.location.href = '/login';
                }}
                className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-gray-400 text-sm">My Tasks</p>
                <p className="text-2xl font-semibold text-white">8</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-gray-400 text-sm">Completed</p>
                <p className="text-2xl font-semibold text-white">5</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-gray-400 text-sm">In Progress</p>
                <p className="text-2xl font-semibold text-white">3</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-600 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-gray-400 text-sm">Contribution Score</p>
                <p className="text-2xl font-semibold text-white">92</p>
              </div>
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* My Tasks */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                My Tasks
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500" />
                    <div>
                      <p className="text-white font-medium">API Integration</p>
                      <p className="text-gray-400 text-sm">Connect frontend with backend services</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-yellow-900 text-yellow-300 text-xs rounded">High</span>
                    <span className="text-gray-400 text-xs">Due: Jan 15</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500" />
                    <div>
                      <p className="text-white font-medium">User Authentication</p>
                      <p className="text-gray-400 text-sm">Implement login and registration</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-red-900 text-red-300 text-xs rounded">Critical</span>
                    <span className="text-gray-400 text-xs">Due: Jan 12</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg opacity-50">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" checked className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500" />
                    <div>
                      <p className="text-white font-medium line-through">Database Schema</p>
                      <p className="text-gray-400 text-sm line-through">Design and implement data models</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-green-900 text-green-300 text-xs rounded">Completed</span>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <input type="checkbox" className="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500" />
                    <div>
                      <p className="text-white font-medium">UI Components</p>
                      <p className="text-gray-400 text-sm">Build reusable component library</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-blue-900 text-blue-300 text-xs rounded">Medium</span>
                    <span className="text-gray-400 text-xs">Due: Jan 18</span>
                  </div>
                </div>
              </div>

              <button className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                View All Tasks
              </button>
            </div>
          </div>

          {/* Team Information */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM9 9a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Team Alpha
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">SL</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Sarah Lee</p>
                      <p className="text-gray-400 text-sm">Team Leader</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-red-900 text-red-300 text-xs rounded">Leader</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">JS</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">John Smith</p>
                      <p className="text-gray-400 text-sm">Frontend Developer</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded">Member</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-blue-600">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">{user.name?.charAt(0) || 'U'}</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">{user.name} (You)</p>
                      <p className="text-gray-400 text-sm">Backend Developer</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-blue-900 text-blue-300 text-xs rounded">Member</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">AD</span>
                    </div>
                    <div>
                      <p className="text-white font-medium">Alice Davis</p>
                      <p className="text-gray-400 text-sm">UI/UX Designer</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-gray-700 text-gray-300 text-xs rounded">Member</span>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-800 rounded-lg">
                <h3 className="text-white font-medium mb-2">Project: HealthMoni AI</h3>
                <p className="text-gray-400 text-sm mb-3">AI-powered healthcare solution for remote patient monitoring and predictive diagnostics.</p>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-xs">Progress</span>
                  <span className="text-white text-xs">65%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{width: '65%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress & Announcements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* My Progress */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                My Progress
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Technical Skills</span>
                    <span className="text-blue-400">85%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{width: '85%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Task Completion</span>
                    <span className="text-green-400">62%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{width: '62%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Team Collaboration</span>
                    <span className="text-purple-400">90%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-purple-600 h-2 rounded-full" style={{width: '90%'}}></div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-white font-medium">Innovation</span>
                    <span className="text-yellow-400">78%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div className="bg-yellow-600 h-2 rounded-full" style={{width: '78%'}}></div>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-900/20 border border-blue-800 rounded-lg">
                <h3 className="text-blue-300 font-medium text-sm mb-1">Performance Insight</h3>
                <p className="text-gray-300 text-sm">Your collaboration skills are exceptional! Keep up the great teamwork.</p>
              </div>
            </div>
          </div>

          {/* Announcements & Updates */}
          <div className="bg-gray-900 border border-gray-800 rounded-lg">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-lg font-semibold text-white flex items-center">
                <svg className="w-5 h-5 mr-2 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
                Announcements
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="p-3 bg-yellow-900/20 border border-yellow-800 rounded-lg">
                  <h3 className="text-yellow-300 font-medium text-sm mb-1">Phase 2 Deadline Extended</h3>
                  <p className="text-gray-300 text-sm">Great news! Phase 2 deadline extended to Jan 20th. Use this time wisely!</p>
                  <p className="text-gray-400 text-xs mt-2">Posted 6 hours ago</p>
                </div>

                <div className="p-3 bg-blue-900/20 border border-blue-800 rounded-lg">
                  <h3 className="text-blue-300 font-medium text-sm mb-1">New Learning Resources</h3>
                  <p className="text-gray-300 text-sm">Access new tutorials and documentation in the resources section.</p>
                  <p className="text-gray-400 text-xs mt-2">Posted 1 day ago</p>
                </div>

                <div className="p-3 bg-green-900/20 border border-green-800 rounded-lg">
                  <h3 className="text-green-300 font-medium text-sm mb-1">Team Meeting Tomorrow</h3>
                  <p className="text-gray-300 text-sm">Don't forget about the team standup at 10 AM. Check your calendar!</p>
                  <p className="text-gray-400 text-xs mt-2">Posted 2 days ago</p>
                </div>

                <div className="p-3 bg-purple-900/20 border border-purple-800 rounded-lg">
                  <h3 className="text-purple-300 font-medium text-sm mb-1">Mentorship Opportunity</h3>
                  <p className="text-gray-300 text-sm">Senior developers available for 1-on-1 mentoring sessions.</p>
                  <p className="text-gray-400 text-xs mt-2">Posted 3 days ago</p>
                </div>
              </div>

              <button className="w-full mt-6 bg-yellow-600 hover:bg-yellow-700 text-black px-4 py-2 rounded-lg text-sm font-medium">
                View All Announcements
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
