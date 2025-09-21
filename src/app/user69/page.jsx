'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function User69Page() {
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('desc')
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    filterAndSortUsers()
  }, [users, searchTerm, selectedRole, sortBy, sortOrder])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user69/users')
      if (!response.ok) {
        throw new Error('Failed to fetch users')
      }
      const data = await response.json()
      setUsers(data.users)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortUsers = () => {
    let filtered = users.filter(user => {
      const matchesSearch = 
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.includes(searchTerm) ||
        user._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesRole = selectedRole === 'all' || user.role === selectedRole
      
      return matchesSearch && matchesRole
    })

    // Sort users
    filtered.sort((a, b) => {
      let aValue = a[sortBy]
      let bValue = b[sortBy]
      
      if (sortBy === 'name') {
        aValue = `${a.firstName} ${a.lastName}`
        bValue = `${b.firstName} ${b.lastName}`
      }
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase()
        bValue = bValue.toLowerCase()
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

    setFilteredUsers(filtered)
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  const openPasswordModal = (user) => {
    setSelectedUser(user)
    setNewPassword('')
    setConfirmPassword('')
    setShowPasswordModal(true)
  }

  const closePasswordModal = () => {
    setShowPasswordModal(false)
    setSelectedUser(null)
    setNewPassword('')
    setConfirmPassword('')
  }

  const handlePasswordChange = async () => {
    if (!newPassword || !confirmPassword) {
      alert('Please fill in both password fields')
      return
    }

    if (newPassword !== confirmPassword) {
      alert('Passwords do not match')
      return
    }

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long')
      return
    }

    try {
      setPasswordChangeLoading(true)
      const response = await fetch('/api/user69/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: selectedUser._id,
          newPassword: newPassword
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to change password')
      }

      alert('Password changed successfully!')
      closePasswordModal()
      fetchUsers() // Refresh user data
    } catch (err) {
      alert('Error changing password: ' + err.message)
    } finally {
      setPasswordChangeLoading(false)
    }
  }

  const getRoleStats = () => {
    const stats = users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1
      return acc
    }, {})
    return stats
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Loading users...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              All Registered Users - Database View
            </CardTitle>
            <p className="text-center text-gray-600">
              Total Users: {users.length} | Filtered: {filteredUsers.length}
            </p>
          </CardHeader>
        </Card>

        {/* Role Statistics */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Role Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              {Object.entries(getRoleStats()).map(([role, count]) => (
                <div key={role} className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    role === 'super_admin' ? 'bg-purple-100 text-purple-800' :
                    role === 'admin' ? 'bg-red-100 text-red-800' :
                    role === 'evaluator' ? 'bg-blue-100 text-blue-800' :
                    role === 'leader' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {role}: {count}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Search and Filter Controls */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Search</label>
                <Input
                  placeholder="Search by name, email, phone, ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Filter by Role</label>
                <select 
                  className="w-full p-2 border text-red-700 rounded"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="all">All Roles</option>
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="evaluator">Evaluator</option>
                  <option value="leader">Leader</option>
                  <option value="member">Member</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Sort By</label>
                <select 
                  className="w-full p-2 border rounded"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="createdAt">Created Date</option>
                  <option value="name">Name</option>
                  <option value="role">Role</option>
                  <option value="email">Email</option>
                  <option value="lastLogin">Last Login</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Sort Order</label>
                <select 
                  className="w-full p-2 border rounded"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <Button 
                onClick={() => {
                  setSearchTerm('')
                  setSelectedRole('all')
                  setSortBy('createdAt')
                  setSortOrder('desc')
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
              
              <Button 
                onClick={fetchUsers}
                variant="outline"
              >
                Refresh Data
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((user, index) => (
            <Card key={user._id} className="shadow-lg">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center justify-between">
                  <span>{user.firstName} {user.lastName}</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    user.role === 'super_admin' ? 'bg-purple-100 text-purple-800' :
                    user.role === 'admin' ? 'bg-red-100 text-red-800' :
                    user.role === 'evaluator' ? 'bg-blue-100 text-blue-800' :
                    user.role === 'leader' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {user.role}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="text-sm">
                  <strong>ID:</strong> 
                  <span className="font-mono text-xs ml-1">{user._id}</span>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="ml-2 h-4 w-4 p-0"
                    onClick={() => copyToClipboard(user._id)}
                  >
                    📋
                  </Button>
                </div>
                
                {user.email && (
                  <div className="text-sm">
                    <strong>Email:</strong> {user.email}
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="ml-2 h-4 w-4 p-0"
                      onClick={() => copyToClipboard(user.email)}
                    >
                      📋
                    </Button>
                  </div>
                )}
                
                {user.phone && (
                  <div className="text-sm">
                    <strong>Phone:</strong> {user.phone}
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="ml-2 h-4 w-4 p-0"
                      onClick={() => copyToClipboard(user.phone)}
                    >
                      📋
                    </Button>
                  </div>
                )}

                <div className="text-sm">
                  <strong>Password:</strong> 
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="ml-2 h-6 text-xs"
                    onClick={() => openPasswordModal(user)}
                  >
                    Change Password
                  </Button>
                </div>
                
                <div className="text-sm">
                  <strong>Status:</strong> 
                  <span className={`ml-2 px-2 py-1 rounded text-xs ${
                    user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                {user.specialization && (
                  <div className="text-sm">
                    <strong>Specialization:</strong> {user.specialization}
                  </div>
                )}

                {user.department && (
                  <div className="text-sm">
                    <strong>Department:</strong> {user.department}
                  </div>
                )}

                {user.lastLogin && (
                  <div className="text-sm">
                    <strong>Last Login:</strong> {new Date(user.lastLogin).toLocaleString()}
                  </div>
                )}

                <div className="text-sm">
                  <strong>Created:</strong> {new Date(user.createdAt).toLocaleString()}
                </div>

                <div className="text-sm">
                  <strong>Updated:</strong> {new Date(user.updatedAt).toLocaleString()}
                </div>

                {user.permissions && user.permissions.length > 0 && (
                  <div className="text-sm">
                    <strong>Permissions:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {user.permissions.map((perm, i) => (
                        <span key={i} className="px-1 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded">
                          {perm}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredUsers.length === 0 && !loading && (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-500">
                {searchTerm || selectedRole !== 'all' 
                  ? 'No users found matching your filters.' 
                  : 'No users found in the database.'
                }
              </p>
              {(searchTerm || selectedRole !== 'all') && (
                <Button 
                  className="mt-2"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedRole('all')
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Raw JSON Data</span>
              <Button 
                onClick={() => copyToClipboard(JSON.stringify(filteredUsers, null, 2))}
                variant="outline"
                size="sm"
              >
                Copy JSON
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-100 p-4 rounded text-xs overflow-auto max-h-96">
              {JSON.stringify(filteredUsers, null, 2)}
            </pre>
          </CardContent>
        </Card>

        {/* Password Change Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <p className="text-sm text-gray-600">
                  Changing password for: <strong>{selectedUser?.firstName} {selectedUser?.lastName}</strong>
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">New Password</label>
                  <Input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Confirm Password</label>
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>

                <div className="flex gap-2 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={closePasswordModal}
                    disabled={passwordChangeLoading}
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handlePasswordChange}
                    disabled={passwordChangeLoading}
                  >
                    {passwordChangeLoading ? 'Changing...' : 'Change Password'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
