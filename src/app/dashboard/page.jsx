'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Trophy, Calendar, MessageSquare, Settings, LogOut, Bell, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [team, setTeam] = useState(null)
  const [tasks, setTasks] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [announcements, setAnnouncements] = useState([])
  
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // In a real app, you'd get user data from your auth context/session
      // For now, we'll create mock data
      setUser({
        name: 'John Doe',
        email: 'john@example.com',
        role: 'leader',
        teamCode: '12300'
      })

      setTeam({
        teamName: 'TechnoVators',
        instituteName: 'ABC Institute of Technology',
        memberCount: 4,
        members: [
          { name: 'John Doe', role: 'leader' },
          { name: 'Jane Smith', role: 'member' },
          { name: 'Mike Johnson', role: 'member' },
          { name: 'Sarah Wilson', role: 'member' }
        ]
      })

      setTasks([
        {
          id: 1,
          title: 'Business Plan Submission',
          phase: 'Phase 1',
          deadline: '2025-10-15',
          status: 'submitted',
          description: 'Submit a comprehensive business plan for your startup idea'
        },
        {
          id: 2,
          title: 'Market Research Report',
          phase: 'Phase 1',
          deadline: '2025-10-20',
          status: 'pending',
          description: 'Conduct market research and submit detailed report'
        },
        {
          id: 3,
          title: 'Prototype Development',
          phase: 'Phase 2',
          deadline: '2025-11-01',
          status: 'coming_soon',
          description: 'Develop a working prototype of your solution'
        }
      ])

      setLeaderboard([
        { rank: 1, teamName: 'InnovateX', points: 485, trend: 'up' },
        { rank: 2, teamName: 'TechStars', points: 462, trend: 'down' },
        { rank: 3, teamName: 'TechnoVators', points: 448, trend: 'up' },
        { rank: 4, teamName: 'FutureBuilders', points: 435, trend: 'same' },
        { rank: 5, teamName: 'CodeCrafters', points: 420, trend: 'down' }
      ])

      setAnnouncements([
        {
          id: 1,
          title: 'Phase 2 Tasks Released',
          message: 'New tasks for Phase 2 are now available. Check your tasks section.',
          date: '2025-09-20',
          type: 'info'
        },
        {
          id: 2,
          title: 'Deadline Extended',
          message: 'Market Research Report deadline has been extended to Oct 25.',
          date: '2025-09-19',
          type: 'warning'
        }
      ])

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'submitted':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'pending':
        return <Clock className="h-5 w-5 text-yellow-500" />
      case 'coming_soon':
        return <AlertCircle className="h-5 w-5 text-gray-400" />
      default:
        return <Clock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'submitted':
        return 'Submitted'
      case 'pending':
        return 'Pending'
      case 'coming_soon':
        return 'Coming Soon'
      default:
        return 'Unknown'
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 bg-grid-pattern flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-400"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 bg-grid-pattern">
      {/* Header */}
      <header className="f1-card border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div>
              <h1 className="text-2xl font-bold text-white">TEC 2025 Dashboard</h1>
              <p className="text-sm text-gray-400">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </Button>
              <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="f1-card border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Team Members</p>
                      <p className="text-2xl font-bold text-white">{team?.memberCount}</p>
                    </div>
                    <Users className="h-8 w-8 text-red-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="f1-card border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Current Rank</p>
                      <p className="text-2xl font-bold text-white">#3</p>
                    </div>
                    <Trophy className="h-8 w-8 text-yellow-400" />
                  </div>
                </CardContent>
              </Card>

              <Card className="f1-card border-gray-700">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Tasks Completed</p>
                      <p className="text-2xl font-bold text-white">1/3</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-green-400" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Tasks */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Calendar className="mr-2 h-5 w-5" />
                  Current Tasks
                </CardTitle>
                <CardDescription className="text-gray-400">
                  Track your progress and upcoming deadlines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tasks.map((task) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border border-gray-600 rounded-lg p-4 hover:shadow-md transition-shadow bg-gray-800/50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            {getStatusIcon(task.status)}
                            <h3 className="font-semibold text-white">{task.title}</h3>
                            <span className="text-xs bg-red-400/20 text-red-400 px-2 py-1 rounded-full border border-red-400/30">
                              {task.phase}
                            </span>
                          </div>
                          <p className="text-sm text-gray-400 mb-2">
                            {task.description}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>Deadline: {task.deadline}</span>
                            <span>Status: {getStatusText(task.status)}</span>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant={task.status === 'coming_soon' ? 'outline' : 'default'}
                          disabled={task.status === 'coming_soon'}
                          className={task.status === 'coming_soon' ? 'border-gray-600 text-gray-400' : 'f1-accent'}
                        >
                          {task.status === 'submitted' ? 'View' : task.status === 'coming_soon' ? 'Locked' : 'Submit'}
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Announcements */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <MessageSquare className="mr-2 h-5 w-5" />
                  Recent Announcements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {announcements.map((announcement) => (
                    <div
                      key={announcement.id}
                      className="border-l-4 border-red-400 bg-red-900/20 p-4 rounded-r-lg"
                    >
                      <h4 className="font-semibold text-white mb-1">
                        {announcement.title}
                      </h4>
                      <p className="text-sm text-gray-400 mb-2">
                        {announcement.message}
                      </p>
                      <p className="text-xs text-gray-500">{announcement.date}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Team Info */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Team Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-white">{team?.teamName}</h3>
                    <p className="text-sm text-gray-400">{team?.instituteName}</p>
                    <p className="text-xs text-gray-500">Team Code: {user?.teamCode}</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-white mb-2">Members ({team?.memberCount})</h4>
                    <div className="space-y-2">
                      {team?.members.map((member, index) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="text-gray-300">{member.name}</span>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            member.role === 'leader' 
                              ? 'bg-red-400/20 text-red-400 border border-red-400/30' 
                              : 'bg-gray-700 text-gray-400 border border-gray-600'
                          }`}>
                            {member.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {user?.role === 'leader' && (
                    <Button className="w-full f1-accent" size="sm">
                      <Users className="mr-2 h-4 w-4" />
                      Manage Team
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Leaderboard */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="flex items-center text-white">
                  <Trophy className="mr-2 h-5 w-5" />
                  Leaderboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard.map((team, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        team.teamName === 'TechnoVators' 
                          ? 'bg-red-900/20 border border-red-400/30' 
                          : 'bg-gray-800/50 border border-gray-600'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          team.rank === 1 ? 'bg-yellow-400 text-black' :
                          team.rank === 2 ? 'bg-gray-400 text-white' :
                          team.rank === 3 ? 'bg-orange-400 text-black' :
                          'bg-gray-600 text-gray-300'
                        }`}>
                          {team.rank}
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">
                            {team.teamName}
                          </p>
                          <p className="text-xs text-gray-400">{team.points} points</p>
                        </div>
                      </div>
                      <div className="text-xs text-gray-400">
                        {team.trend === 'up' && '↑'}
                        {team.trend === 'down' && '↓'}
                        {team.trend === 'same' && '→'}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
