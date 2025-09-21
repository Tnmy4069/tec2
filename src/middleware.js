import { NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production')

// Protected routes configuration
const protectedRoutes = {
  '/admin/super': ['super_admin'],
  '/admin': ['admin', 'super_admin'],
  '/evaluator': ['evaluator', 'admin', 'super_admin'],
  '/leader': ['leader', 'admin', 'super_admin'],
  '/member': ['member', 'leader', 'admin', 'super_admin'],
  '/api/admin': ['admin', 'super_admin'],
  '/api/evaluator': ['evaluator', 'admin', 'super_admin']
}

export async function middleware(request) {
  const { pathname } = request.nextUrl
  
  // Skip middleware for API routes that don't need protection
  if (pathname.startsWith('/api/auth/login') || 
      pathname.startsWith('/api/auth/register') ||
      pathname.startsWith('/api/auth/profile') ||
      pathname.startsWith('/_next') ||
      pathname.startsWith('/favicon')) {
    return NextResponse.next()
  }
  
  // Check if the current path needs protection
  const needsAuth = Object.keys(protectedRoutes).some(route => 
    pathname.startsWith(route)
  )
  
  if (!needsAuth) {
    return NextResponse.next()
  }
  
  // Get token from cookies or Authorization header
  let token = request.cookies.get('token')?.value
  
  if (!token) {
    const authHeader = request.headers.get('authorization')
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7)
    }
  }

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    // Verify JWT token using jose (edge runtime compatible)
    const { payload } = await jwtVerify(token, secret)
    
    // Check role permissions for the route
    const requiredRoles = Object.entries(protectedRoutes).find(([route]) => 
      pathname.startsWith(route)
    )?.[1]
    
    if (requiredRoles && !requiredRoles.includes(payload.role)) {
      // Redirect to appropriate dashboard based on role
      const redirectMap = {
        'super_admin': '/admin/super',
        'admin': '/admin',
        'evaluator': '/evaluator',
        'leader': '/leader',
        'member': '/member'
      }
      
      const userDashboard = redirectMap[payload.role] || '/login'
      return NextResponse.redirect(new URL(userDashboard, request.url))
    }
    
    // Add user info to request headers for API routes
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('user-id', payload.userId)
    requestHeaders.set('user-role', payload.role)
    requestHeaders.set('user-permissions', JSON.stringify(payload.permissions || []))
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
    
  } catch (error) {
    console.error('JWT verification failed:', error)
    // Clear invalid token and redirect to login
    const response = NextResponse.redirect(new URL('/login', request.url))
    response.cookies.delete('token')
    return response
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
