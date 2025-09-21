'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  
  useEffect(() => {
    checkAuth()
  }, [])
  
  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/profile')
      
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Auth check failed:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }
  
  const login = async (email, password) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setUser(data.user)
        
        // Redirect based on role
        const redirectPaths = {
          'super_admin': '/admin/super',
          'admin': '/admin',
          'evaluator': '/evaluator',
          'leader': '/dashboard',
          'member': '/dashboard'
        }
        
        const redirectPath = redirectPaths[data.user.role] || '/dashboard'
        router.push(redirectPath)
        
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }
  
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      router.push('/')
    }
  }
  
  const updateProfile = async (profileData) => {
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData)
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setUser(prev => ({ ...prev, ...data.user }))
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }
  
  // Permission checking utilities
  const hasRole = (requiredRole) => {
    if (!user) return false
    
    const hierarchy = {
      'super_admin': 5,
      'admin': 4,
      'evaluator': 3,
      'leader': 2,
      'member': 1
    }
    
    return hierarchy[user.role] >= hierarchy[requiredRole]
  }
  
  const hasPermission = (resource, action = 'read') => {
    if (!user) return false
    
    const permissions = {
      'super_admin': {
        'all': ['create', 'read', 'update', 'delete']
      },
      'admin': {
        'teams': ['create', 'read', 'update', 'delete'],
        'tasks': ['create', 'read', 'update', 'delete'],
        'phases': ['create', 'read', 'update', 'delete'],
        'announcements': ['create', 'read', 'update', 'delete'],
        'evaluations': ['read', 'update', 'publish'],
        'leaderboard': ['read', 'update']
      },
      'evaluator': {
        'submissions': ['read'],
        'evaluations': ['create', 'read', 'update'],
        'tasks': ['read']
      },
      'leader': {
        'team': ['read', 'update'],
        'team_members': ['create', 'read', 'update', 'delete'],
        'submissions': ['create', 'read', 'update'],
        'tasks': ['read'],
        'profile': ['read', 'update']
      },
      'member': {
        'team': ['read'],
        'submissions': ['create', 'read'],
        'tasks': ['read'],
        'profile': ['read', 'update']
      }
    }
    
    // Super admin has access to everything
    if (user.role === 'super_admin') return true
    
    const userPermissions = permissions[user.role]
    if (!userPermissions || !userPermissions[resource]) {
      return false
    }
    
    return userPermissions[resource].includes(action)
  }
  
  const canAccess = (path) => {
    if (!user) return false
    
    const pathPermissions = {
      '/admin/super': 'super_admin',
      '/admin': 'admin',
      '/evaluator': 'evaluator',
      '/dashboard': 'member'
    }
    
    const requiredRole = Object.keys(pathPermissions).find(route => 
      path.startsWith(route)
    )
    
    if (requiredRole) {
      return hasRole(pathPermissions[requiredRole])
    }
    
    return true // Public route
  }
  
  const value = {
    user,
    isLoading,
    login,
    logout,
    updateProfile,
    hasRole,
    hasPermission,
    canAccess,
    checkAuth
  }
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

// Higher-order component for protecting routes
export function withAuth(WrappedComponent, requiredRole = null) {
  return function AuthenticatedComponent(props) {
    const { user, isLoading, hasRole } = useAuth()
    const router = useRouter()
    
    useEffect(() => {
      if (!isLoading) {
        if (!user) {
          router.push('/login')
          return
        }
        
        if (requiredRole && !hasRole(requiredRole)) {
          // Redirect to appropriate dashboard
          const redirectPaths = {
            'super_admin': '/admin/super',
            'admin': '/admin',
            'evaluator': '/evaluator',
            'leader': '/dashboard',
            'member': '/dashboard'
          }
          
          const userDashboard = redirectPaths[user.role] || '/dashboard'
          router.push(userDashboard)
          return
        }
      }
    }, [user, isLoading, hasRole, router])
    
    if (isLoading) {
      return (
        <div className="min-h-screen bg-gray-950 bg-grid-pattern flex items-center justify-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-400"></div>
        </div>
      )
    }
    
    if (!user || (requiredRole && !hasRole(requiredRole))) {
      return null // Will redirect via useEffect
    }
    
    return <WrappedComponent {...props} />
  }
}
