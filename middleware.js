import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function middleware(request) {
  // Check if the request is for a protected route
  const protectedPaths = ['/dashboard', '/api/protected']
  const pathname = request.nextUrl.pathname

  const isProtectedRoute = protectedPaths.some(path => 
    pathname.startsWith(path)
  )

  if (isProtectedRoute) {
    const token = request.cookies.get('token')?.value

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    try {
      // Verify the token
      const decoded = jwt.verify(token, JWT_SECRET)
      
      // Add user info to request headers
      const requestHeaders = new Headers(request.headers)
      requestHeaders.set('x-user-id', decoded.userId)
      requestHeaders.set('x-user-role', decoded.role)
      requestHeaders.set('x-user-email', decoded.email)
      
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      })
    } catch (error) {
      // Token is invalid
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/protected/:path*'
  ]
}
