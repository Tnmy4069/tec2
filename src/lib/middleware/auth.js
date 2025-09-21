import { NextResponse } from 'next/server'
import { getUserFromToken, checkPermission, logAuditAction } from '@/lib/auth'

// Higher-order function to create role-based middleware
export function withAuth(requiredRole = null, requiredPermissions = null) {
  return function authMiddleware(handler) {
    return async function(request, context) {
      try {
        // Get token from cookie or Authorization header
        const token = request.cookies.get('token')?.value || 
                     request.headers.get('authorization')?.replace('Bearer ', '')
        
        if (!token) {
          return NextResponse.json(
            { error: 'Authentication required' },
            { status: 401 }
          )
        }
        
        // Get user from token
        const user = await getUserFromToken(token)
        if (!user) {
          return NextResponse.json(
            { error: 'Invalid or expired token' },
            { status: 401 }
          )
        }
        
        // Check if user is active
        if (!user.isActive) {
          return NextResponse.json(
            { error: 'Account is disabled' },
            { status: 403 }
          )
        }
        
        // Check role requirement
        if (requiredRole && !user.hasPermission(requiredRole)) {
          // Log unauthorized access attempt
          await logAuditAction({
            userId: user._id,
            userRole: user.role,
            userName: user.name,
            action: 'unauthorized_access_attempt',
            resourceType: 'system',
            details: { 
              requiredRole, 
              userRole: user.role,
              endpoint: request.url 
            },
            ipAddress: getClientIP(request),
            userAgent: request.headers.get('user-agent')
          })
          
          return NextResponse.json(
            { error: 'Insufficient permissions' },
            { status: 403 }
          )
        }
        
        // Check specific permissions
        if (requiredPermissions) {
          const { resource, action } = requiredPermissions
          if (!checkPermission(user.role, resource, action)) {
            await logAuditAction({
              userId: user._id,
              userRole: user.role,
              userName: user.name,
              action: 'unauthorized_access_attempt',
              resourceType: 'system',
              details: { 
                requiredPermission: requiredPermissions,
                userRole: user.role,
                endpoint: request.url 
              },
              ipAddress: getClientIP(request),
              userAgent: request.headers.get('user-agent')
            })
            
            return NextResponse.json(
              { error: 'Insufficient permissions' },
              { status: 403 }
            )
          }
        }
        
        // Add user to request context
        request.user = user
        request.userContext = {
          userId: user._id,
          role: user.role,
          teamId: user.teamId,
          permissions: {
            checkPermission: (resource, action) => checkPermission(user.role, resource, action),
            hasMinimumRole: (role) => user.hasPermission(role)
          }
        }
        
        // Update last login
        user.lastLogin = new Date()
        await user.save()
        
        return handler(request, context)
        
      } catch (error) {
        console.error('Auth middleware error:', error)
        return NextResponse.json(
          { error: 'Authentication error' },
          { status: 500 }
        )
      }
    }
  }
}

// Middleware for different roles
export const withSuperAdmin = withAuth('super_admin')
export const withAdmin = withAuth('admin')
export const withEvaluator = withAuth('evaluator')
export const withLeader = withAuth('leader')
export const withMember = withAuth('member')

// Middleware for specific permissions
export const withPermission = (resource, action) => withAuth(null, { resource, action })

// Helper function to get client IP
function getClientIP(request) {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  const remoteAddr = request.headers.get('x-remote-addr')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  return realIP || remoteAddr || 'unknown'
}

// Role checking utility for client-side
export function requireRole(userRole, requiredRole) {
  const hierarchy = {
    'super_admin': 5,
    'admin': 4,
    'evaluator': 3,
    'leader': 2,
    'member': 1
  }
  
  return hierarchy[userRole] >= hierarchy[requiredRole]
}

// Permission checking utility for client-side
export function hasPermission(userRole, resource, action = 'read') {
  return checkPermission(userRole, resource, action)
}
