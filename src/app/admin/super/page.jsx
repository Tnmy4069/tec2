'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { 
  Users, 
  UserPlus, 
  UserMinus, 
  Shield, 
  Eye, 
  Edit, 
  Trash2, 
  Search,
  Filter,
  Download
} from 'lucide-react'

export default function SuperAdminDashboard() {
  const [users, setUsers] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [stats, setStats] = useState({})
  const [isLoading, setIsLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateUser, setShowCreateUser] = useState(false)
  
  useEffect(() => {
    fetchDashboardData()
  }, [selectedRole, searchTerm])
  
  const fetchDashboardData = async () => {
    try {
      // Fetch users
      const usersResponse = await fetch(`/api/admin/users?role=${selectedRole}&search=${searchTerm}`)
      const usersData = await usersResponse.json()
      setUsers(usersData.users || [])
      
      // Fetch audit logs
      const logsResponse = await fetch('/api/admin/audit-logs?limit=10')
      const logsData = await logsResponse.json()
      setAuditLogs(logsData.logs || [])
      
      // Calculate stats
      const statsData = {
        totalUsers: usersData.users?.length || 0,
        totalAdmins: usersData.users?.filter(u => u.role === 'admin').length || 0,
        totalEvaluators: usersData.users?.filter(u => u.role === 'evaluator').length || 0,
        totalLeaders: usersData.users?.filter(u => u.role === 'leader').length || 0,
        totalMembers: usersData.users?.filter(u => u.role === 'member').length || 0,
        recentActions: logsData.stats?.length || 0
      }
      setStats(statsData)
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleUserAction = async (action, userId) => {
    try {
      let response
      
      switch (action) {
        case 'disable':
          response = await fetch(`/api/admin/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: false })
          })
          break
        
        case 'enable':
          response = await fetch(`/api/admin/users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: true })
          })
          break
        
        case 'delete':
          if (confirm('Are you sure you want to delete this user?')) {
            response = await fetch(`/api/admin/users/${userId}`, {
              method: 'DELETE'
            })
          }
          break
        
        default:
          return
      }
      
      if (response?.ok) {
        fetchDashboardData() // Refresh data
      }
      
    } catch (error) {
      console.error('Error performing user action:', error)
    }
  }
  
  const getRoleBadgeColor = (role) => {
    const colors = {
      'super_admin': 'bg-purple-500',
      'admin': 'bg-red-500',
      'evaluator': 'bg-blue-500',
      'leader': 'bg-green-500',
      'member': 'bg-gray-500'
    }
    return colors[role] || 'bg-gray-500'
  }
  
  const getActionBadgeColor = (action) => {
    const colors = {
      'login': 'bg-green-500',
      'logout': 'bg-gray-500',
      'user_created': 'bg-blue-500',
      'user_updated': 'bg-yellow-500',
      'user_deleted': 'bg-red-500',
      'team_created': 'bg-purple-500',
      'task_submitted': 'bg-indigo-500'
    }
    return colors[action] || 'bg-gray-500'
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
              <h1 className="text-2xl font-bold text-white">Super Admin Dashboard</h1>
              <p className="text-sm text-gray-400">Manage users and view audit logs</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setShowCreateUser(true)}
                className="f1-accent"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                Create User
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Quick Navigation */}
      <div className="container mx-auto px-4 py-4">
        <Card className="f1-card border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Admin Tools</h2>
              <div className="flex space-x-3">
                <Link href="/admin/super/users">
                  <Button className="f1-accent">
                    <Users className="h-4 w-4 mr-2" />
                    Advanced User Management
                  </Button>
                </Link>
                <Link href="/user69">
                  <Button 
                    variant="outline" 
                    className="border-gray-600 text-white hover:bg-gray-800"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Database View
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Users</p>
                  <p className="text-2xl font-bold text-white">{stats.totalUsers}</p>
                </div>
                <Users className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Admins</p>
                  <p className="text-2xl font-bold text-white">{stats.totalAdmins}</p>
                </div>
                <Shield className="h-8 w-8 text-red-400" />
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
                <Eye className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Teams</p>
                  <p className="text-2xl font-bold text-white">{stats.totalLeaders}</p>
                </div>
                <Users className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* User Management */}
          <div className="lg:col-span-2">
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">User Management</CardTitle>
                <CardDescription className="text-gray-400">
                  Manage all system users and their permissions
                </CardDescription>
                
                {/* Filters */}
                <div className="flex gap-4 mt-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-gray-800 border-gray-600"
                    />
                  </div>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                  >
                    <option value="all">All Roles</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">Admin</option>
                    <option value="evaluator">Evaluator</option>
                    <option value="leader">Leader</option>
                    <option value="member">Member</option>
                  </select>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {users.map((user) => (
                    <div
                      key={user._id}
                      className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg border border-gray-600"
                    >
                      <div className="flex items-center space-x-4">
                        <div>
                          <h3 className="font-semibold text-white">{user.name}</h3>
                          <p className="text-sm text-gray-400">{user.email}</p>
                        </div>
                        <Badge className={`${getRoleBadgeColor(user.role)} text-white`}>
                          {user.role.replace('_', ' ')}
                        </Badge>
                        <Badge variant={user.isActive ? 'default' : 'destructive'}>
                          {user.isActive ? 'Active' : 'Disabled'}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUserAction(user.isActive ? 'disable' : 'enable', user._id)}
                          className="border-gray-600 text-gray-300 hover:bg-gray-800"
                        >
                          {user.isActive ? <UserMinus className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-gray-600 text-gray-300 hover:bg-gray-800"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUserAction('delete', user._id)}
                          className="border-red-600 text-red-400 hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Audit Logs */}
          <div>
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Recent Activity</CardTitle>
                <CardDescription className="text-gray-400">
                  Latest system audit logs
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  {auditLogs.map((log) => (
                    <div
                      key={log._id}
                      className="p-3 bg-gray-800/50 rounded-lg border border-gray-600"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Badge className={`${getActionBadgeColor(log.action)} text-white text-xs`}>
                          {log.action.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-white">{log.userName}</p>
                      <p className="text-xs text-gray-400">{log.details?.description || 'No description'}</p>
                    </div>
                  ))}
                </div>
                
                <Button 
                  variant="outline" 
                  className="w-full mt-4 border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  View All Logs
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
