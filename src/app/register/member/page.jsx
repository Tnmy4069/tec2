'use client'

import { useState, useEffect, Suspense } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Users, Mail, Phone, Calendar, BookOpen, Search } from 'lucide-react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'

function MemberRegistrationContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const codeFromUrl = searchParams.get('code')
  
  const [step, setStep] = useState(1) // 1: Enter Code, 2: Fill Details
  const [teamCode, setTeamCode] = useState(codeFromUrl || '')
  const [teamInfo, setTeamInfo] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    year: '',
    branch: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (codeFromUrl) {
      handleTeamCodeSubmit()
    }
  }, [codeFromUrl])

  const handleTeamCodeSubmit = async () => {
    if (!teamCode.trim()) {
      setErrors({ teamCode: 'Please enter a team code' })
      return
    }

    setIsLoading(true)
    setErrors({})

    try {
      const response = await fetch(`/api/team/verify?code=${teamCode}`)
      const data = await response.json()

      if (response.ok) {
        setTeamInfo(data.team)
        setStep(2)
      } else {
        setErrors({ teamCode: data.message || 'Invalid team code' })
      }
    } catch (error) {
      setErrors({ teamCode: 'Network error. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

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
    
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required'
    if (!formData.email.trim()) newErrors.email = 'Email is required'
    if (!formData.year.trim()) newErrors.year = 'Year is required'
    if (!formData.branch.trim()) newErrors.branch = 'Branch is required'
    if (!formData.password.trim()) newErrors.password = 'Password is required'
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    
    // Phone validation
    const phoneRegex = /^[0-9]{10}$/
    if (formData.phone && !phoneRegex.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Please enter a valid 10-digit phone number'
    }
    
    // Password validation
    if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long'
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
      const response = await fetch('/api/auth/register/member', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          teamCode
        }),
      })

      const data = await response.json()

      if (response.ok) {
        // Registration successful
        router.push('/registration-success-member')
      } else {
        // Handle error
        setErrors({ submit: data.message || 'Registration failed. Please try again.' })
      }
    } catch (error) {
      setErrors({ submit: 'Network error. Please check your connection and try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 bg-grid-pattern">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center text-red-400 hover:text-red-300 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mx-auto"
        >
          <Card className="f1-card racing-lines shadow-2xl border-gray-700">
            <CardHeader className="text-center space-y-4">
              <div className="mx-auto w-16 h-16 f1-accent rounded-full flex items-center justify-center">
                <Users className="h-8 w-8 text-black" />
              </div>
              <CardTitle className="text-3xl font-bold text-white">Join a Team</CardTitle>
              <CardDescription className="text-lg text-gray-300">
                {step === 1 ? 'Enter your team code to get started' : 'Complete your registration'}
              </CardDescription>
            </CardHeader>

            <CardContent>
              {step === 1 ? (
                /* Step 1: Enter Team Code */
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="teamCode">Team Code</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="teamCode"
                        value={teamCode}
                        onChange={(e) => setTeamCode(e.target.value)}
                        placeholder="Enter 5-digit team code (e.g., 12300)"
                        className={`pl-10 text-center text-lg ${errors.teamCode ? 'border-red-500' : ''}`}
                        maxLength={5}
                      />
                    </div>
                    {errors.teamCode && <p className="text-red-400 text-sm">{errors.teamCode}</p>}
                  </div>

                  <Button
                    onClick={handleTeamCodeSubmit}
                    className="w-full text-lg py-6 f1-accent"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Verifying...' : 'Verify Team Code'}
                  </Button>

                  <div className="text-center text-sm text-gray-400">
                    Don't have a team code?{' '}
                    <Link href="/register/leader" className="text-red-400 hover:text-red-300 transition-colors">
                      Register as Team Leader
                    </Link>
                  </div>
                </div>
              ) : (
                /* Step 2: Registration Form */
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Team Information Display */}
                  {teamInfo && (
                    <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 mb-6">
                      <h3 className="font-semibold text-blue-300 mb-2">
                        Joining Team: {teamInfo.teamName}
                      </h3>
                      <p className="text-sm text-blue-400">
                        {teamInfo.instituteName}, {teamInfo.city}
                      </p>
                      <p className="text-xs text-blue-500 mt-1">
                        Team Code: {teamCode}
                      </p>
                    </div>
                  )}

                  {/* Personal Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white">Personal Information</h3>
                    
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Your full name"
                        className={errors.name ? 'border-red-500' : ''}
                      />
                      {errors.name && <p className="text-red-400 text-sm">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="phone"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="1234567890"
                            className={`pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                          />
                        </div>
                        {errors.phone && <p className="text-red-400 text-sm">{errors.phone}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="your.email@example.com"
                            className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
                          />
                        </div>
                        {errors.email && <p className="text-red-400 text-sm">{errors.email}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Academic Information */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-white">Academic Information</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="year">Year *</Label>
                        <div className="relative">
                          <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="year"
                            name="year"
                            value={formData.year}
                            onChange={handleInputChange}
                            placeholder="e.g. 2nd Year"
                            className={`pl-10 ${errors.year ? 'border-red-500' : ''}`}
                          />
                        </div>
                        {errors.year && <p className="text-red-400 text-sm">{errors.year}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="branch">Branch *</Label>
                        <div className="relative">
                          <BookOpen className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="branch"
                            name="branch"
                            value={formData.branch}
                            onChange={handleInputChange}
                            placeholder="e.g. Computer Science"
                            className={`pl-10 ${errors.branch ? 'border-red-500' : ''}`}
                          />
                        </div>
                        {errors.branch && <p className="text-red-400 text-sm">{errors.branch}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create a strong password"
                      className={errors.password ? 'border-red-500' : ''}
                    />
                    {errors.password && <p className="text-red-400 text-sm">{errors.password}</p>}
                  </div>

                  {/* Submit Error */}
                  {errors.submit && (
                    <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-md">
                      <p className="text-red-400 text-sm">{errors.submit}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 f1-accent"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Joining...' : 'Join Team'}
                    </Button>
                  </div>

                  <div className="text-center text-sm text-gray-400">
                    Already have an account?{' '}
                    <Link href="/login" className="text-red-400 hover:text-red-300 transition-colors">
                      Login here
                    </Link>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

export default function MemberRegistration() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <MemberRegistrationContent />
    </Suspense>
  )
}
