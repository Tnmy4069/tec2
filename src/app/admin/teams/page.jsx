'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'
import { 
  Users, 
  ArrowLeft, 
  Search, 
  Filter,
  Plus,
  Eye,
  Edit,
  Trash2,
  Crown,
  UserCheck,
  Calendar,
  Trophy,
  ChevronDown,
  ChevronRight,
  X,
  Save,
  User,
  Mail,
  Phone
} from 'lucide-react'

export default function TeamsManagement() {
  const router = useRouter()
  const [teams, setTeams] = useState([])
  const [filteredTeams, setFilteredTeams] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [isMounted, setIsMounted] = useState(false)
  const [expandedTeams, setExpandedTeams] = useState(new Set())
  const [showAddTeamModal, setShowAddTeamModal] = useState(false)
  const [isCreatingTeam, setIsCreatingTeam] = useState(false)
  const [newTeam, setNewTeam] = useState({
    teamName: '',
    teamCode: '',
    institute: '',
    maxMembers: 5
  })

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      fetchTeams()
    }
  }, [isMounted])

  useEffect(() => {
    filterTeams()
  }, [teams, searchQuery, statusFilter])

  const fetchTeams = async () => {
    try {
      setIsLoading(true)
      
      if (typeof window === 'undefined') {
        return
      }

      const headers = {
        'Content-Type': 'application/json'
      }

      const response = await fetch('/api/public/teams', { headers })
      
      if (response.status === 401) {
        console.warn('Unauthorized access, redirecting to login')
        router.push('/login')
        return
      }

      if (response.ok) {
        const data = await response.json()
        console.log('Teams API response:', data)
        console.log('First team members:', data.teams?.[0]?.members)
        setTeams(data.teams || [])
      } else {
        console.error('Failed to fetch teams:', response.status)
      }
    } catch (error) {
      console.error('Error fetching teams:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filterTeams = () => {
    let filtered = teams

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(team =>
        team.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        team.leader?.name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(team => team.status === statusFilter)
    }

    setFilteredTeams(filtered)
  }

  const getStatusBadge = (status) => {
    const variants = {
      'active': 'bg-green-500',
      'inactive': 'bg-gray-500',
      'disqualified': 'bg-red-500'
    }
    
    return (
      <Badge className={`${variants[status] || 'bg-gray-500'} text-white`}>
        {status || 'unknown'}
      </Badge>
    )
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString()
  }

  const toggleTeamExpansion = (teamId) => {
    const newExpanded = new Set(expandedTeams)
    if (newExpanded.has(teamId)) {
      newExpanded.delete(teamId)
    } else {
      newExpanded.add(teamId)
    }
    setExpandedTeams(newExpanded)
  }

  const handleCreateTeam = async () => {
    try {
      setIsCreatingTeam(true)
      
      const response = await fetch('/api/admin/teams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newTeam)
      })

      if (response.ok) {
        const result = await response.json()
        setShowAddTeamModal(false)
        setNewTeam({
          teamName: '',
          teamCode: '',
          institute: '',
          maxMembers: 5
        })
        fetchTeams() // Refresh the teams list
      } else {
        console.error('Failed to create team:', response.status)
      }
    } catch (error) {
      console.error('Error creating team:', error)
    } finally {
      setIsCreatingTeam(false)
    }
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
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => router.push('/admin')}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-white">Teams & Members</h1>
                <p className="text-sm text-gray-400">Manage competition teams and participants</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                className="f1-accent"
                onClick={() => setShowAddTeamModal(true)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Team
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filter Controls */}
        <Card className="f1-card border-gray-700 mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Label htmlFor="search" className="text-white mb-2 block">Search Teams</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="search"
                    placeholder="Search by team name or leader..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-600 text-white"
                  />
                </div>
              </div>
              <div className="w-full md:w-48">
                <Label htmlFor="status" className="text-white mb-2 block">Filter by Status</Label>
                <select
                  id="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-md"
                >
                  <option value="all">All Teams</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="disqualified">Disqualified</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Teams</p>
                  <p className="text-2xl font-bold text-white">{teams.length}</p>
                </div>
                <Users className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Active Teams</p>
                  <p className="text-2xl font-bold text-white">
                    {teams.filter(t => t.status === 'active').length}
                  </p>
                </div>
                <UserCheck className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Members</p>
                  <p className="text-2xl font-bold text-white">
                    {teams.reduce((sum, team) => sum + (team.members?.length || 0), 0)}
                  </p>
                </div>
                <Users className="h-8 w-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Avg Score</p>
                  <p className="text-2xl font-bold text-white">
                    {teams.length > 0 
                      ? Math.round(teams.reduce((sum, team) => sum + (team.totalScore || 0), 0) / teams.length)
                      : 0
                    }
                  </p>
                </div>
                <Trophy className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Teams Table */}
        <Card className="f1-card border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Teams ({filteredTeams.length})</CardTitle>
            <CardDescription className="text-gray-400">
              All registered teams in the competition
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-4">
              {filteredTeams.length > 0 ? (
                filteredTeams.map((team) => (
                  <motion.div
                    key={team.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-800/50 rounded-lg border border-gray-600 overflow-hidden"
                  >
                    {/* Team Header */}
                    <div className="flex items-center justify-between p-4">
                      <div className="flex items-center space-x-4 flex-1">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-blue-500 rounded-lg flex items-center justify-center">
                            <Users className="h-6 w-6 text-white" />
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold text-white text-lg">{team.name}</h3>
                            {getStatusBadge(team.status)}
                          </div>
                          
                          <div className="flex items-center space-x-4 mt-2">
                            <div className="flex items-center space-x-1">
                              <Crown className="h-4 w-4 text-yellow-400" />
                              <span className="text-sm text-gray-400">
                                Leader: {team.leader?.name || team.leader || 'Not assigned'}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Users className="h-4 w-4 text-blue-400" />
                              <span className="text-sm text-gray-400">
                                {team.members?.length || 0} members
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Trophy className="h-4 w-4 text-yellow-400" />
                              <span className="text-sm text-gray-400">
                                Score: {team.totalScore || 0}
                              </span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-4 w-4 text-gray-400" />
                              <span className="text-sm text-gray-400">
                                Created: {formatDate(team.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="border-gray-600 text-gray-300 hover:bg-gray-700"
                          onClick={() => toggleTeamExpansion(team.id)}
                        >
                          {expandedTeams.has(team.id) ? (
                            <ChevronDown className="h-4 w-4 mr-1" />
                          ) : (
                            <ChevronRight className="h-4 w-4 mr-1" />
                          )}
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-700">
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button size="sm" variant="outline" className="border-red-600 text-red-400 hover:bg-red-900/20">
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>

                    {/* Expandable Members Section */}
                    <AnimatePresence>
                      {expandedTeams.has(team.id) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="border-t border-gray-600"
                        >
                          <div className="p-4 bg-gray-900/50">
                            <h4 className="text-white font-semibold mb-4 flex items-center">
                              <Users className="h-4 w-4 mr-2" />
                              Team Members ({team.members?.length || 0})
                            </h4>
                            
                            {team.members && team.members.length > 0 ? (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {team.members.map((member, index) => (
                                  <div
                                    key={member._id || index}
                                    className="bg-gray-800 rounded-lg p-4 border border-gray-700"
                                  >
                                    <div className="flex items-center space-x-3">
                                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                                        {member.role === 'leader' ? (
                                          <Crown className="h-5 w-5 text-white" />
                                        ) : (
                                          <User className="h-5 w-5 text-white" />
                                        )}
                                      </div>
                                      <div className="flex-1">
                                        <h5 className="text-white font-medium">
                                          {member.name || member.userId || 'Unknown Member'}
                                        </h5>
                                        <div className="flex items-center space-x-2">
                                          <Badge 
                                            className={`text-xs ${
                                              member.role === 'leader' 
                                                ? 'bg-yellow-500' 
                                                : 'bg-blue-500'
                                            } text-white`}
                                          >
                                            {member.role || 'member'}
                                          </Badge>
                                          <span className="text-xs text-gray-400">
                                            Joined: {formatDate(member.joinedAt)}
                                          </span>
                                        </div>
                                        {member.email && (
                                          <div className="flex items-center text-xs text-gray-400 mt-1">
                                            <Mail className="h-3 w-3 mr-1" />
                                            {member.email}
                                          </div>
                                        )}
                                        {member.phone && (
                                          <div className="flex items-center text-xs text-gray-400 mt-1">
                                            <Phone className="h-3 w-3 mr-1" />
                                            {member.phone}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <Users className="h-12 w-12 text-gray-600 mx-auto mb-2" />
                                <p className="text-gray-400">No members found for this team</p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">No teams found</h3>
                  <p className="text-gray-500 mb-4">
                    {searchQuery || statusFilter !== 'all' 
                      ? 'No teams match your current filters.' 
                      : 'No teams have been created yet.'}
                  </p>
                  {(!searchQuery && statusFilter === 'all') && (
                    <Button className="f1-accent">
                      <Plus className="h-4 w-4 mr-2" />
                      Create First Team
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Team Modal */}
      {showAddTeamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowAddTeamModal(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative bg-gray-900 rounded-lg border border-gray-700 p-6 w-full max-w-md mx-4"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white">Add New Team</h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddTeamModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="teamName" className="text-white">Team Name</Label>
                <Input
                  id="teamName"
                  placeholder="Enter team name"
                  value={newTeam.teamName}
                  onChange={(e) => setNewTeam({ ...newTeam, teamName: e.target.value })}
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>

              <div>
                <Label htmlFor="teamCode" className="text-white">Team Code</Label>
                <Input
                  id="teamCode"
                  placeholder="Enter unique team code"
                  value={newTeam.teamCode}
                  onChange={(e) => setNewTeam({ ...newTeam, teamCode: e.target.value })}
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>

              <div>
                <Label htmlFor="institute" className="text-white">Institute</Label>
                <Input
                  id="institute"
                  placeholder="Enter institute name"
                  value={newTeam.institute}
                  onChange={(e) => setNewTeam({ ...newTeam, institute: e.target.value })}
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>

              <div>
                <Label htmlFor="maxMembers" className="text-white">Max Members</Label>
                <Input
                  id="maxMembers"
                  type="number"
                  min="1"
                  max="10"
                  value={newTeam.maxMembers}
                  onChange={(e) => setNewTeam({ ...newTeam, maxMembers: parseInt(e.target.value) || 5 })}
                  className="bg-gray-800 border-gray-600 text-white"
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button
                variant="outline"
                className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                onClick={() => setShowAddTeamModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 f1-accent"
                onClick={handleCreateTeam}
                disabled={isCreatingTeam || !newTeam.teamName || !newTeam.teamCode}
              >
                {isCreatingTeam ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Create Team
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
