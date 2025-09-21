import { NextResponse } from 'next/server'
import { getUserFromToken, logAuditAction } from '@/lib/auth'

export async function POST(request) {
  try {
    // Get token from cookie
    const token = request.cookies.get('token')?.value
    
    if (token) {
      // Get user for audit logging
      const user = await getUserFromToken(token)
      
      if (user) {
        // Log logout
        await logAuditAction({
          userId: user._id,
          userRole: user.role,
          userName: user.name,
          action: 'logout',
          resourceType: 'system',
          details: { 
            email: user.email,
            role: user.role
          },
          ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
          userAgent: request.headers.get('user-agent')
        })
      }
    }
    
    // Clear the cookie
    const response = NextResponse.json({
      message: 'Logout successful'
    })
    
    response.cookies.set('token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 0 // Expire immediately
    })
    
    return response
    
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
