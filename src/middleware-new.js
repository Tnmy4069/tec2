import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret')

// Protected routes configuration
const protectedRoutes = {
  '/admin/super': ['SUPER_ADMIN'],
  '/admin': ['ADMIN', 'SUPER_ADMIN'],
  '/evaluator': ['EVALUATOR', 'ADMIN', 'SUPER_ADMIN'],
  '/leader': ['LEADER', 'ADMIN', 'SUPER_ADMIN'],
  '/member': ['MEMBER', 'LEADER', 'ADMIN', 'SUPER_ADMIN'],
  '/api/admin': ['ADMIN', 'SUPER_ADMIN'],
  '/api/evaluator': ['EVALUATOR', 'ADMIN', 'SUPER_ADMIN']
}

export async function middleware(request) {
  const { pathname } = request.nextUrl
  
  // Check if the current path needs protection
  const needsAuth = Object.keys(protectedRoutes).some(route => 
    pathname.startsWith(route)
  )
  
  if (!needsAuth) {
    return NextResponse.next()
  }
  
  // Get token from cookies
  const token = request.cookies.get('token')?.value
  
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  try {
    // Verify JWT token
    const { payload } = await jwtVerify(token, secret)
    
    // Check role permissions for the route
    const requiredRoles = Object.entries(protectedRoutes).find(([route]) => 
      pathname.startsWith(route)
    )?.[1]
    
    if (requiredRoles && !requiredRoles.includes(payload.role)) {
      // Redirect to appropriate dashboard based on role
      const redirectMap = {
        'SUPER_ADMIN': '/admin/super',
        'ADMIN': '/admin',
        'EVALUATOR': '/evaluator',
        'LEADER': '/leader',
        'MEMBER': '/member'
      }
      
      const userDashboard = redirectMap[payload.role] || '/login'
      return NextResponse.redirect(new URL(userDashboard, request.url))
    }
    
    // Add user info to request headers for API routes
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('user-id', payload.id)
    requestHeaders.set('user-role', payload.role)
    requestHeaders.set('user-permissions', JSON.stringify(payload.permissions || []))
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
    
  } catch (error) {
    console.error('JWT verification failed:', error)
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/evaluator/:path*',
    '/leader/:path*',
    '/member/:path*',
    '/api/admin/:path*',
    '/api/evaluator/:path*'
  ]
}
