'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, LogIn, Mail, Lock, Phone } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    role: 'member',
    email: '',
    phone: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const roles = [
    { value: 'super_admin', label: 'Super Admin' },
    { value: 'admin', label: 'Admin' },
    { value: 'evaluator', label: 'Evaluator' },
    { value: 'leader', label: 'Leader' },
    { value: 'member', label: 'Member' }
  ]

  const requiresPhone = ['leader', 'member']

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.role) newErrors.role = 'Role is required'
    if (!formData.password.trim()) newErrors.password = 'Password is required'
    
    if (requiresPhone.includes(formData.role)) {
      // Phone validation for Leader and Member
      if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
      const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
      if (formData.phone && !phoneRegex.test(formData.phone.replace(/\s+/g, ''))) {
        newErrors.phone = 'Please enter a valid phone number'
      }
    } else {
      // Email validation for Super Admin, Admin, Evaluator
      if (!formData.email.trim()) newErrors.email = 'Email is required'
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (formData.email && !emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsLoading(true)
    
    try {
      const loginData = {
        password: formData.password,
        role: formData.role
      }
      
      // Add email or phone based on role
      if (requiresPhone.includes(formData.role)) {
        loginData.phone = formData.phone
      } else {
        loginData.email = formData.email
      }

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loginData),
      })

      let data;
      try {
        data = await response.json()
      } catch (error) {
        console.error('Failed to parse response as JSON:', error)
        setErrors({ submit: 'Invalid response from server' })
        return
      }

      if (response.ok) {
        // Store the token in localStorage for client-side API calls
        if (data.token) {
          localStorage.setItem('token', data.token)
        }
        
        // Login successful - wait briefly for cookie to be set, then redirect based on role
        await new Promise(resolve => setTimeout(resolve, 200)); // Longer delay for cookie setting
        
        let redirectUrl = '/dashboard'
        switch (data.user.role) {
          case 'super_admin':
            redirectUrl = '/admin/super'
            break
          case 'admin':
            redirectUrl = '/admin'
            break
          case 'evaluator':
            redirectUrl = '/evaluator'
            break
          case 'leader':
            redirectUrl = '/leader'
            break
          case 'member':
            redirectUrl = '/member'
            break
        }
        
        // Use window.location.href for a hard redirect to ensure middleware sees the cookie
        window.location.href = redirectUrl
      } else {
        // Handle error
        setErrors({ submit: data.message || 'Login failed. Please try again.' })
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please check your connection and try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-primary hover:text-primary/80 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-md mx-auto"
        >
          <Card className="shadow-xl f1-card">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 f1-accent rounded-full flex items-center justify-center">
                <LogIn className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-card-foreground">Welcome Back</CardTitle>
              <CardDescription className="text-lg text-muted-foreground">
                Sign in to your TEC 2025 account
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Role Selection */}
                <div className="space-y-2">
                  <Label htmlFor="role">Select Role</Label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        role: e.target.value,
                        email: '', // Clear email when switching roles
                        phone: ''  // Clear phone when switching roles
                      }))
                      // Clear errors when role changes
                      setErrors({})
                    }}
                    className={`w-full h-10 px-3 py-2 border text-slate-600 rounded-md bg-background text-foreground ${errors.role ? 'border-destructive' : 'border-input'} focus:outline-none focus:ring-2 focus:ring-ring`}
                  >
                    {roles.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  {errors.role && <p className="text-destructive text-sm">{errors.role}</p>}
                </div>

                {/* Conditional Email/Phone Input */}
                {requiresPhone.includes(formData.role) ? (
                  // Phone Input for Leader and Member
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+1234567890"
                        className={`pl-10 bg-input text-foreground ${errors.phone ? 'border-destructive' : 'border-border'}`}
                      />
                    </div>
                    {errors.phone && <p className="text-destructive text-sm">{errors.phone}</p>}
                  </div>
                ) : (
                  // Email Input for Super Admin, Admin, Evaluator
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="admin@tec2025.com"
                        className={`pl-10 bg-input text-foreground ${errors.email ? 'border-destructive' : 'border-border'}`}
                      />
                    </div>
                    {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Enter your password"
                      className={`pl-10 ${errors.password ? 'border-red-500' : ''}`}
                    />
                  </div>
                  {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                </div>

                {/* Submit Error */}
                {errors.submit && (
                  <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-md">
                    <p className="text-red-400 text-sm">{errors.submit}</p>
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full text-lg py-6 f1-accent"
                  disabled={isLoading}
                >
                  {isLoading ? 'Signing In...' : 'Sign In'}
                </Button>

                <div className="text-center space-y-4">
                  <div className="text-sm text-gray-400">
                    Don't have an account?
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Link href="/register/leader" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full border-gray-600 text-gray-300 hover:bg-gray-800">
                        Register as Leader
                      </Button>
                    </Link>
                    <Link href="/register/member" className="flex-1">
                      <Button variant="outline" size="sm" className="w-full border-gray-600 text-gray-300 hover:bg-gray-800">
                        Join a Team
                      </Button>
                    </Link>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
