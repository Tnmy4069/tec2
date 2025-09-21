'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Users, Mail, Phone, MapPin, Calendar, BookOpen, Instagram, Linkedin } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LeaderRegistration() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    teamName: '',
    leaderName: '',
    leaderPhone: '',
    leaderEmail: '',
    instituteName: '',
    city: '',
    year: '',
    branch: '',
    instagramLink: '',
    linkedinLink: '',
    password: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState({})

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
    
    if (!formData.teamName.trim()) newErrors.teamName = 'E-Cell/Team name is required'
    if (!formData.leaderName.trim()) newErrors.leaderName = 'Leader name is required'
    if (!formData.leaderPhone.trim()) newErrors.leaderPhone = 'Phone number is required'
    if (!formData.leaderEmail.trim()) newErrors.leaderEmail = 'Email is required'
    if (!formData.instituteName.trim()) newErrors.instituteName = 'Institute name is required'
    if (!formData.city.trim()) newErrors.city = 'City is required'
    if (!formData.year.trim()) newErrors.year = 'Year is required'
    if (!formData.branch.trim()) newErrors.branch = 'Branch is required'
    if (!formData.password.trim()) newErrors.password = 'Password is required'
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.leaderEmail && !emailRegex.test(formData.leaderEmail)) {
      newErrors.leaderEmail = 'Please enter a valid email address'
    }
    
    // Phone validation
    const phoneRegex = /^[0-9]{10}$/
    if (formData.leaderPhone && !phoneRegex.test(formData.leaderPhone.replace(/\D/g, ''))) {
      newErrors.leaderPhone = 'Please enter a valid 10-digit phone number'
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
      const response = await fetch('/api/auth/register/leader', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        // Registration successful
        router.push('/registration-success?teamCode=' + data.teamCode)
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
              <CardTitle className="text-3xl font-bold text-white">Register Your E-Cell</CardTitle>
              <CardDescription className="text-lg text-gray-300">
                Join TEC 2025 and lead your team to entrepreneurial success
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Team Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Team Information</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="teamName">E-Cell / Team Name *</Label>
                    <Input
                      id="teamName"
                      name="teamName"
                      value={formData.teamName}
                      onChange={handleInputChange}
                      placeholder="Enter your E-Cell or team name"
                      className={errors.teamName ? 'border-red-500' : ''}
                    />
                    {errors.teamName && <p className="text-red-400 text-sm">{errors.teamName}</p>}
                  </div>
                </div>

                {/* Leader Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Leader Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="leaderName">Leader Name *</Label>
                      <Input
                        id="leaderName"
                        name="leaderName"
                        value={formData.leaderName}
                        onChange={handleInputChange}
                        placeholder="Your full name"
                        className={errors.leaderName ? 'border-red-500' : ''}
                      />
                      {errors.leaderName && <p className="text-red-500 text-sm">{errors.leaderName}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="leaderPhone">Phone Number *</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="leaderPhone"
                          name="leaderPhone"
                          value={formData.leaderPhone}
                          onChange={handleInputChange}
                          placeholder="1234567890"
                          className={`pl-10 ${errors.leaderPhone ? 'border-red-500' : ''}`}
                        />
                      </div>
                      {errors.leaderPhone && <p className="text-red-400 text-sm">{errors.leaderPhone}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="leaderEmail">Email Address *</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="leaderEmail"
                        name="leaderEmail"
                        type="email"
                        value={formData.leaderEmail}
                        onChange={handleInputChange}
                        placeholder="your.email@example.com"
                        className={`pl-10 ${errors.leaderEmail ? 'border-red-500' : ''}`}
                      />
                    </div>
                    {errors.leaderEmail && <p className="text-red-400 text-sm">{errors.leaderEmail}</p>}
                  </div>
                </div>

                {/* Institute Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Institute Information</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="instituteName">Institute Name *</Label>
                    <Input
                      id="instituteName"
                      name="instituteName"
                      value={formData.instituteName}
                      onChange={handleInputChange}
                      placeholder="Your college/university name"
                      className={errors.instituteName ? 'border-red-500' : ''}
                    />
                    {errors.instituteName && <p className="text-red-400 text-sm">{errors.instituteName}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="city"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          placeholder="Your city"
                          className={`pl-10 ${errors.city ? 'border-red-500' : ''}`}
                        />
                      </div>
                      {errors.city && <p className="text-red-400 text-sm">{errors.city}</p>}
                    </div>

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

                {/* Social Links */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Social Links (Optional)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instagramLink">E-Cell Instagram</Label>
                      <div className="relative">
                        <Instagram className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="instagramLink"
                          name="instagramLink"
                          value={formData.instagramLink}
                          onChange={handleInputChange}
                          placeholder="https://instagram.com/your_ecell"
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="linkedinLink">E-Cell LinkedIn</Label>
                      <div className="relative">
                        <Linkedin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="linkedinLink"
                          name="linkedinLink"
                          value={formData.linkedinLink}
                          onChange={handleInputChange}
                          placeholder="https://linkedin.com/company/your_ecell"
                          className="pl-10"
                        />
                      </div>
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

                {/* Submit Button */}
                <Button
                  type="submit"
                  className="w-full text-lg py-6 f1-accent"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating Account...' : 'Register E-Cell'}
                </Button>

                <div className="text-center text-sm text-gray-400">
                  Already have an account?{' '}
                  <Link href="/login" className="text-red-400 hover:text-red-300 transition-colors">
                    Login here
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
