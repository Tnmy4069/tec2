import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'
import { generateToken, logAuditEvent } from '@/lib/auth'

export async function POST(request) {
  try {
    await connectToDatabase()
    
    const { phone, email, password, role } = await request.json()
    
    if (!password || !role) {
      return NextResponse.json(
        { error: 'Password and role are required' },
        { status: 400 }
      )
    }

    // Determine if we need phone or email based on role
    const requiresPhone = ['leader', 'member']
    
    if (requiresPhone.includes(role)) {
      if (!phone) {
        return NextResponse.json(
          { error: 'Phone number is required for this role' },
          { status: 400 }
        )
      }
    } else {
      if (!email) {
        return NextResponse.json(
          { error: 'Email is required for this role' },
          { status: 400 }
        )
      }
    }
    
    // Find user by phone or email and role
    let user
    if (requiresPhone.includes(role)) {
      user = await User.findOne({ phone, role })
    } else {
      user = await User.findOne({ email, role })
    }
    
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }
    
    // Check if account is active
    if (!user.isActive) {
      return NextResponse.json(
        { error: 'Account is disabled. Contact administrator.' },
        { status: 403 }
      )
    }
    
    // Verify password
    const isValidPassword = await user.comparePassword(password)
    
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }
    
    // Generate JWT token
    const token = await generateToken(user)
    
    // Log successful login
    await logAuditEvent(user._id.toString(), 'login', {
      userName: user.name,
      role: user.role,
      resourceType: 'system',
      phone: user.phone,
      email: user.email,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent')
    })
    
    // Update last login
    user.lastLogin = new Date()
    await user.save()
    
    // Prepare user data (excluding password)
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      permissions: user.permissions,
      status: user.status,
      team: user.team,
      lastLogin: user.lastLogin
    }
    
    // Set cookie
    const response = NextResponse.json({
      message: 'Login successful',
      user: userData,
      token
    })
    
    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/' // Explicitly set path
    })
    
    return response
    
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
