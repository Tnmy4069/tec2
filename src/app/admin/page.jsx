'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useRouter } from 'next/navigation'
import { 
  Users, 
  Trophy, 
  Calendar, 
  MessageSquare, 
  Settings, 
  FileText,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  EyeOff,
  Shield
} from 'lucide-react'

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({})
  const [teams, setTeams] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [leaderboardVisible, setLeaderboardVisible] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)
  
  useEffect(() => {
    setIsMounted(true)
  }, [])
  
  useEffect(() => {
    if (isMounted) {
      fetchDashboardData()
    }
  }, [isMounted])
  
  const fetchDashboardData = async () => {
    try {
      setIsLoading(true)
      
      // Ensure we're on the client side before accessing localStorage
      if (typeof window === 'undefined') {
        return
      }
      
      // Since API routes rely on middleware-set headers (from cookies), 
      // we don't need to send Authorization headers
      const headers = {
        'Content-Type': 'application/json'
      }
      
      // Fetch dashboard statistics
      const statsResponse = await fetch('/api/admin/dashboard', { headers })
      if (statsResponse.status === 401) {
        console.warn('Unauthorized access, redirecting to login')
        localStorage.removeItem('token')
        router.push('/login')
        return
      }
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData.stats)
      }
      
      // Fetch teams data
      const teamsResponse = await fetch('/api/admin/teams?limit=5', { headers })
      if (teamsResponse.ok) {
        const teamsData = await teamsResponse.json()
        setTeams(teamsData.teams || [])
      }
      
      // Fetch recent submissions
      const submissionsResponse = await fetch('/api/admin/submissions?limit=5&status=all', { headers })
      if (submissionsResponse.ok) {
        const submissionsData = await submissionsResponse.json()
        setSubmissions(submissionsData.submissions || [])
      }
      
      // Check leaderboard visibility
      const leaderboardResponse = await fetch('/api/admin/leaderboard/toggle', { headers })
      if (leaderboardResponse.ok) {
        const leaderboardData = await leaderboardResponse.json()
        setLeaderboardVisible(leaderboardData.visible)
      }
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      // If there's a network or other error, don't redirect unless specifically unauthorized
    } finally {
      setIsLoading(false)
    }
  }
  
  const toggleLeaderboard = async () => {
    try {
      const response = await fetch('/api/admin/leaderboard/toggle', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ visible: !leaderboardVisible })
      })
      
      if (response.ok) {
        setLeaderboardVisible(!leaderboardVisible)
      } else if (response.status === 401) {
        localStorage.removeItem('token')
        router.push('/login')
      }
    } catch (error) {
      console.error('Error toggling leaderboard:', error)
    }
  }
  
  const getStatusIcon = (status) => {
    switch (status) {
      case 'evaluated':
        return <CheckCircle className="h-5 w-5 text-green-400" />
      case 'submitted':
      case 'under_review':
        return <Clock className="h-5 w-5 text-yellow-400" />
      case 'needs_revision':
        return <AlertCircle className="h-5 w-5 text-orange-400" />
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />
    }
  }
  
  const getStatusBadge = (status) => {
    const variants = {
      'evaluated': 'bg-green-500',
      'submitted': 'bg-blue-500',
      'under_review': 'bg-yellow-500',
      'needs_revision': 'bg-orange-500'
    }
    
    return (
      <Badge className={`${variants[status]} text-white`}>
        {status.replace('_', ' ')}
      </Badge>
    )
  }
  
  if (!isMounted || isLoading) {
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
              <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-sm text-gray-400">Manage TEC 2025 competition</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                <MessageSquare className="h-4 w-4 mr-2" />
                Announcements
              </Button>
              <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Teams</p>
                  <p className="text-2xl font-bold text-white">{stats.totalTeams}</p>
                </div>
                <Users className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Participants</p>
                  <p className="text-2xl font-bold text-white">{stats.totalParticipants}</p>
                </div>
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Evaluators</p>
                  <p className="text-2xl font-bold text-white">{stats.totalEvaluators}</p>
                </div>
                <Eye className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Pending Evaluations</p>
                  <p className="text-2xl font-bold text-white">{stats.pendingEvaluations}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Button 
            className="f1-accent h-20 text-lg"
            onClick={() => router.push('/admin/teams')}
          >
            <Users className="h-6 w-6 mr-2" />
            Teams & Members
          </Button>
          
          <Button 
            className="f1-accent h-20 text-lg"
            onClick={() => router.push('/admin/evaluators')}
          >
            <Shield className="h-6 w-6 mr-2" />
            Manage Evaluators
          </Button>
          
          <Button className="f1-accent h-20 text-lg">
            <MessageSquare className="h-6 w-6 mr-2" />
            Announcements
          </Button>
          
          <Button className="f1-accent h-20 text-lg">
            <Calendar className="h-6 w-6 mr-2" />
            Tasks Management
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Submissions */}
          <div className="lg:col-span-2">
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Recent Submissions</CardTitle>
                <CardDescription className="text-gray-400">
                  Latest task submissions requiring attention
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <motion.div
                      key={submission.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-600"
                    >
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(submission.status)}
                        <div>
                          <h3 className="font-semibold text-white">{submission.task?.title || 'Unknown Task'}</h3>
                          <p className="text-sm text-gray-400">
                            {submission.team?.name || 'Unknown Team'} • Phase {submission.task?.phase || 'N/A'}
                          </p>
                          <p className="text-xs text-gray-500">
                            Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        {getStatusBadge(submission.status)}
                        <Button size="sm" className="f1-accent">
                          Review
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Control Panel */}
          <div className="space-y-6">
            {/* Leaderboard Control */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Leaderboard Control</CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-white">Leaderboard Visibility</span>
                    <Button
                      onClick={toggleLeaderboard}
                      variant="outline"
                      className={`border-gray-600 ${leaderboardVisible ? 'text-green-400' : 'text-red-400'}`}
                    >
                      {leaderboardVisible ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                      {leaderboardVisible ? 'Visible' : 'Hidden'}
                    </Button>
                  </div>
                  
                  {!leaderboardVisible && (
                    <div className="p-3 bg-yellow-900/20 border border-yellow-500/30 rounded-lg">
                      <p className="text-yellow-400 text-sm">
                        Custom message: "Leaderboard will be visible after Phase 1 is complete"
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Phase Statistics */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Phase Statistics</CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Phase 1 Submissions</span>
                    <span className="text-white font-semibold">{stats.phase1Submissions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Phase 2 Submissions</span>
                    <span className="text-white font-semibold">{stats.phase2Submissions}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Phase 3 Submissions</span>
                    <span className="text-white font-semibold">{stats.phase3Submissions}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Quick Actions</CardTitle>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full border-gray-600 text-gray-300 hover:bg-gray-800">
                    Bulk Publish Results
                  </Button>
                  <Button variant="outline" className="w-full border-gray-600 text-gray-300 hover:bg-gray-800">
                    Create Announcement
                  </Button>
                  <Button variant="outline" className="w-full border-gray-600 text-gray-300 hover:bg-gray-800">
                    Export Data
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
