'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'
import { 
  Users, 
  Plus, 
  Edit, 
  Trash2, 
  ArrowLeft,
  Mail,
  Shield,
  Building,
  Award,
  CheckCircle,
  XCircle
} from 'lucide-react'

export default function EvaluatorManagement() {
  const router = useRouter()
  const [evaluators, setEvaluators] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingEvaluator, setEditingEvaluator] = useState(null)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    specialization: '',
    department: ''
  })

  useEffect(() => {
    fetchEvaluators()
  }, [])

  const fetchEvaluators = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem('token')
      if (!token) {
        router.push('/login')
        return
      }

      const response = await fetch('/api/admin/evaluators', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setEvaluators(data.evaluators)
      } else {
        console.error('Failed to fetch evaluators')
      }
    } catch (error) {
      console.error('Error fetching evaluators:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('token')
      const url = editingEvaluator 
        ? '/api/admin/evaluators' 
        : '/api/admin/evaluators'
      
      const method = editingEvaluator ? 'PUT' : 'POST'
      const payload = editingEvaluator 
        ? { ...formData, evaluatorId: editingEvaluator._id }
        : formData

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        await fetchEvaluators()
        resetForm()
        setShowCreateForm(false)
        setEditingEvaluator(null)
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to save evaluator')
      }
    } catch (error) {
      console.error('Error saving evaluator:', error)
      alert('Failed to save evaluator')
    }
  }

  const handleEdit = (evaluator) => {
    setEditingEvaluator(evaluator)
    setFormData({
      firstName: evaluator.firstName,
      lastName: evaluator.lastName,
      email: evaluator.email,
      password: '',
      specialization: evaluator.specialization || '',
      department: evaluator.department || ''
    })
    setShowCreateForm(true)
  }

  const handleDelete = async (evaluatorId) => {
    if (!confirm('Are you sure you want to delete this evaluator?')) return

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/admin/evaluators?id=${evaluatorId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        await fetchEvaluators()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to delete evaluator')
      }
    } catch (error) {
      console.error('Error deleting evaluator:', error)
      alert('Failed to delete evaluator')
    }
  }

  const toggleStatus = async (evaluator) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/admin/evaluators', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          evaluatorId: evaluator._id,
          isActive: !evaluator.isActive
        })
      })

      if (response.ok) {
        await fetchEvaluators()
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to update evaluator status')
      }
    } catch (error) {
      console.error('Error updating evaluator status:', error)
      alert('Failed to update evaluator status')
    }
  }

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      specialization: '',
      department: ''
    })
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-lg text-muted-foreground">Loading evaluators...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/admin')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Evaluator Management</h1>
              <p className="text-muted-foreground">Manage evaluators for the TEC Portal</p>
            </div>
          </div>
          <Button
            onClick={() => {
              resetForm()
              setEditingEvaluator(null)
              setShowCreateForm(true)
            }}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Evaluator
          </Button>
        </div>

        {/* Create/Edit Form */}
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  {editingEvaluator ? 'Edit Evaluator' : 'Create New Evaluator'}
                </CardTitle>
                <CardDescription>
                  {editingEvaluator ? 'Update evaluator information' : 'Add a new evaluator to the system'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">
                        Password {editingEvaluator && '(leave blank to keep current)'}
                      </Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        required={!editingEvaluator}
                        minLength="8"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="specialization">Specialization</Label>
                      <Input
                        id="specialization"
                        name="specialization"
                        value={formData.specialization}
                        onChange={handleInputChange}
                        placeholder="e.g., Software Engineering, AI/ML, Web Development"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department</Label>
                      <Input
                        id="department"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        placeholder="e.g., Computer Science, IT, Engineering"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">
                      {editingEvaluator ? 'Update Evaluator' : 'Create Evaluator'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowCreateForm(false)
                        setEditingEvaluator(null)
                        resetForm()
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Evaluators List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {evaluators.map((evaluator, index) => (
            <motion.div
              key={evaluator._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {evaluator.firstName} {evaluator.lastName}
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleStatus(evaluator)}
                      >
                        {evaluator.isActive ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(evaluator)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(evaluator._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <CardDescription className="flex items-center gap-1">
                    <Mail className="h-4 w-4" />
                    {evaluator.email}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status:</span>
                      <Badge variant={evaluator.isActive ? "default" : "secondary"}>
                        {evaluator.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    
                    {evaluator.specialization && (
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{evaluator.specialization}</span>
                      </div>
                    )}
                    
                    {evaluator.department && (
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{evaluator.department}</span>
                      </div>
                    )}
                    
                    <div className="text-xs text-muted-foreground">
                      Created: {new Date(evaluator.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {evaluators.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No Evaluators Found</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first evaluator account.
            </p>
            <Button
              onClick={() => {
                resetForm()
                setEditingEvaluator(null)
                setShowCreateForm(true)
              }}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add First Evaluator
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
