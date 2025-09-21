'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'

export default function UserManagementPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'member',
    password: '',
    year: '',
    branch: '',
    specialization: '',
    experience: 0,
    certifications: '',
    evaluationAreas: ''
  })

  const [editForm, setEditForm] = useState({})

  useEffect(() => {
    fetchUsers()
  }, [currentPage, roleFilter, searchTerm])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
        role: roleFilter,
        search: searchTerm
      })
      
      // const response = await fetch(`/api/user69/users`)
      const response = await fetch(`/api/admin/users?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setUsers(data.users)
        setTotalPages(data.pagination.pages)
      } else {
        alert('Failed to fetch users: ' + data.error)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      alert('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    try {
      const userData = { ...createForm }
      
      // Convert string arrays to arrays for evaluator fields
      if (userData.role === 'evaluator') {
        userData.certifications = userData.certifications ? userData.certifications.split(',').map(s => s.trim()) : []
        userData.evaluationAreas = userData.evaluationAreas ? userData.evaluationAreas.split(',').map(s => s.trim()) : []
        userData.experience = parseInt(userData.experience) || 0
      }
      
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert('User created successfully!')
        setShowCreateModal(false)
        setCreateForm({
          name: '',
          email: '',
          phone: '',
          role: 'member',
          password: '',
          year: '',
          branch: '',
          specialization: '',
          experience: 0,
          certifications: '',
          evaluationAreas: ''
        })
        fetchUsers()
      } else {
        alert('Failed to create user: ' + data.error)
      }
    } catch (error) {
      console.error('Error creating user:', error)
      alert('Failed to create user')
    }
  }

  const handleEditUser = async (e) => {
    e.preventDefault()
    try {
      if (!selectedUser || !selectedUser._id) {
        alert('Error: No user selected for editing')
        return
      }
      
      const userData = { ...editForm }
      
      // Convert string arrays to arrays for evaluator fields
      if (userData.role === 'evaluator') {
        if (userData.certifications && typeof userData.certifications === 'string') {
          userData.certifications = userData.certifications.split(',').map(s => s.trim())
        }
        if (userData.evaluationAreas && typeof userData.evaluationAreas === 'string') {
          userData.evaluationAreas = userData.evaluationAreas.split(',').map(s => s.trim())
        }
        if (userData.experience) {
          userData.experience = parseInt(userData.experience) || 0
        }
      }
      
      const response = await fetch(`/api/admin/users/${selectedUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert('User updated successfully!')
        setShowEditModal(false)
        setSelectedUser(null)
        setEditForm({})
        fetchUsers()
      } else {
        alert('Failed to update user: ' + data.error)
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Failed to update user')
    }
  }

  const handleDeleteUser = async (user) => {
    if (!confirm(`Are you sure you want to delete user: ${user.name || user.email || user.phone}?`)) {
      return
    }
    
    try {
      const response = await fetch(`/api/admin/users/${user._id}`, {
        method: 'DELETE'
      })
      
      const data = await response.json()
      
      if (response.ok) {
        alert('User deleted successfully!')
        fetchUsers()
      } else {
        alert('Failed to delete user: ' + data.error)
      }
    } catch (error) {
      console.error('Error deleting user:', error)
      alert('Failed to delete user')
    }
  }

  const openEditModal = (user) => {
    setSelectedUser(user)
    setEditForm({
      ...user,
      name: user.firstName && user.lastName ? 
        `${user.firstName} ${user.lastName}`.trim() : 
        user.firstName || user.lastName || 'Unknown User',
      certifications: user.certifications ? user.certifications.join(', ') : '',
      evaluationAreas: user.evaluationAreas ? user.evaluationAreas.join(', ') : '',
      password: '' // Don't pre-fill password
    })
    setShowEditModal(true)
  }

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'super_admin': return 'bg-red-500'
      case 'admin': return 'bg-blue-500'
      case 'evaluator': return 'bg-purple-500'
      case 'leader': return 'bg-green-500'
      case 'member': return 'bg-gray-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Create New User
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="search">Search Users</Label>
              <Input
                id="search"
                placeholder="Search by name, email, phone..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
            <div>
              <Label htmlFor="role">Filter by Role</Label>
              <select
                id="role"
                className="w-full p-2 border rounded-md"
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="all">All Roles</option>
                <option value="super_admin">Super Admin</option>
                <option value="admin">Admin</option>
                <option value="evaluator">Evaluator</option>
                <option value="leader">Leader</option>
                <option value="member">Member</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={fetchUsers} variant="outline">
                Refresh
              </Button>
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card className="p-6">
          {loading ? (
            <div className="text-center py-8">Loading users...</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3">Name</th>
                      <th className="text-left p-3">Email/Phone</th>
                      <th className="text-left p-3">Role</th>
                      <th className="text-left p-3">Status</th>
                      <th className="text-left p-3">Created</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id} className="border-b hover:border-green-800">
                        <td className="p-3">
                          <div>
                            <div className="font-medium">
                              {user.firstName && user.lastName ? 
                                `${user.firstName} ${user.lastName}` : 
                                user.firstName || user.lastName || user.name || 'No Name'}
                            </div>
                            {user.year && user.branch && (
                              <div className="text-sm text-gray-500">
                                {user.year} - {user.branch}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-3">
                          <div>
                            {user.email && <div>{user.email}</div>}
                            {user.phone && <div className="text-sm text-gray-600">{user.phone}</div>}
                          </div>
                        </td>
                        <td className="p-3">
                          <Badge className={`${getRoleBadgeColor(user.role)} text-white`}>
                            {user.role.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge className={user.isActive ? 'bg-black text-white' : 'bg-red-500 text-white'}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="p-3 text-sm text-gray-500">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-3">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(user)}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteUser(user)}
                            >
                              Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex justify-between items-center mt-6">
                <div className="text-sm text-gray-500">
                  Showing {users.length} users
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <span className="px-3 py-2">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </Card>

        {/* Create User Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">Create New User</h2>
              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <Label htmlFor="create-name">Name *</Label>
                  <Input
                    id="create-name"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="create-role">Role *</Label>
                  <select
                    id="create-role"
                    className="w-full p-2 border rounded-md"
                    value={createForm.role}
                    onChange={(e) => setCreateForm({...createForm, role: e.target.value})}
                    required
                  >
                    <option value="member">Member</option>
                    <option value="leader">Leader</option>
                    <option value="evaluator">Evaluator</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                {(createForm.role === 'admin' || createForm.role === 'evaluator' || createForm.role === 'super_admin') && (
                  <div>
                    <Label htmlFor="create-email">Email *</Label>
                    <Input
                      id="create-email"
                      type="email"
                      value={createForm.email}
                      onChange={(e) => setCreateForm({...createForm, email: e.target.value})}
                      required
                    />
                  </div>
                )}

                {(createForm.role === 'leader' || createForm.role === 'member') && (
                  <div>
                    <Label htmlFor="create-phone">Phone *</Label>
                    <Input
                      id="create-phone"
                      value={createForm.phone}
                      onChange={(e) => setCreateForm({...createForm, phone: e.target.value})}
                      required
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="create-password">Password</Label>
                  <Input
                    id="create-password"
                    type="password"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                    placeholder="Leave empty for default password"
                  />
                </div>

                {(createForm.role === 'leader' || createForm.role === 'member') && (
                  <>
                    <div>
                      <Label htmlFor="create-year">Year</Label>
                      <Input
                        id="create-year"
                        value={createForm.year}
                        onChange={(e) => setCreateForm({...createForm, year: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-branch">Branch</Label>
                      <Input
                        id="create-branch"
                        value={createForm.branch}
                        onChange={(e) => setCreateForm({...createForm, branch: e.target.value})}
                      />
                    </div>
                  </>
                )}

                {createForm.role === 'evaluator' && (
                  <>
                    <div>
                      <Label htmlFor="create-specialization">Specialization</Label>
                      <Input
                        id="create-specialization"
                        value={createForm.specialization}
                        onChange={(e) => setCreateForm({...createForm, specialization: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-experience">Experience (years)</Label>
                      <Input
                        id="create-experience"
                        type="number"
                        value={createForm.experience}
                        onChange={(e) => setCreateForm({...createForm, experience: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-certifications">Certifications (comma-separated)</Label>
                      <Textarea
                        id="create-certifications"
                        value={createForm.certifications}
                        onChange={(e) => setCreateForm({...createForm, certifications: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="create-evaluationAreas">Evaluation Areas (comma-separated)</Label>
                      <Textarea
                        id="create-evaluationAreas"
                        value={createForm.evaluationAreas}
                        onChange={(e) => setCreateForm({...createForm, evaluationAreas: e.target.value})}
                      />
                    </div>
                  </>
                )}

                <div className="flex space-x-2 pt-4">
                  <Button type="submit" className="bg-green-600 hover:bg-green-700">
                    Create User
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-xl font-bold mb-4">Edit User: {selectedUser.name}</h2>
              <form onSubmit={handleEditUser} className="space-y-4">
                <div>
                  <Label htmlFor="edit-name">Name *</Label>
                  <Input
                    id="edit-name"
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="edit-role">Role *</Label>
                  <select
                    id="edit-role"
                    className="w-full p-2 border rounded-md"
                    value={editForm.role || ''}
                    onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                    required
                  >
                    <option value="member">Member</option>
                    <option value="leader">Leader</option>
                    <option value="evaluator">Evaluator</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>

                {(editForm.role === 'admin' || editForm.role === 'evaluator' || editForm.role === 'super_admin') && (
                  <div>
                    <Label htmlFor="edit-email">Email *</Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editForm.email || ''}
                      onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                      required
                    />
                  </div>
                )}

                {(editForm.role === 'leader' || editForm.role === 'member') && (
                  <div>
                    <Label htmlFor="edit-phone">Phone *</Label>
                    <Input
                      id="edit-phone"
                      value={editForm.phone || ''}
                      onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                      required
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="edit-password">New Password (leave empty to keep current)</Label>
                  <Input
                    id="edit-password"
                    type="password"
                    value={editForm.password || ''}
                    onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                    placeholder="Enter new password or leave empty"
                  />
                </div>

                <div>
                  <Label htmlFor="edit-isActive">Status</Label>
                  <select
                    id="edit-isActive"
                    className="w-full p-2 border rounded-md"
                    value={editForm.isActive ? 'true' : 'false'}
                    onChange={(e) => setEditForm({...editForm, isActive: e.target.value === 'true'})}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>

                {(editForm.role === 'leader' || editForm.role === 'member') && (
                  <>
                    <div>
                      <Label htmlFor="edit-year">Year</Label>
                      <Input
                        id="edit-year"
                        value={editForm.year || ''}
                        onChange={(e) => setEditForm({...editForm, year: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-branch">Branch</Label>
                      <Input
                        id="edit-branch"
                        value={editForm.branch || ''}
                        onChange={(e) => setEditForm({...editForm, branch: e.target.value})}
                      />
                    </div>
                  </>
                )}

                {editForm.role === 'evaluator' && (
                  <>
                    <div>
                      <Label htmlFor="edit-specialization">Specialization</Label>
                      <Input
                        id="edit-specialization"
                        value={editForm.specialization || ''}
                        onChange={(e) => setEditForm({...editForm, specialization: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-experience">Experience (years)</Label>
                      <Input
                        id="edit-experience"
                        type="number"
                        value={editForm.experience || ''}
                        onChange={(e) => setEditForm({...editForm, experience: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-certifications">Certifications (comma-separated)</Label>
                      <Textarea
                        id="edit-certifications"
                        value={editForm.certifications || ''}
                        onChange={(e) => setEditForm({...editForm, certifications: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-evaluationAreas">Evaluation Areas (comma-separated)</Label>
                      <Textarea
                        id="edit-evaluationAreas"
                        value={editForm.evaluationAreas || ''}
                        onChange={(e) => setEditForm({...editForm, evaluationAreas: e.target.value})}
                      />
                    </div>
                  </>
                )}

                <div className="flex space-x-2 pt-4">
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Update User
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
