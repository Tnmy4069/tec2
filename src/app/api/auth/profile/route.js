import { NextResponse } from 'next/server'
import { withAuth } from '@/lib/middleware/auth'

// Get current user profile
export const GET = withAuth()(async (request) => {
  try {
    const user = request.user
    
    // Return user data (excluding password)
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      year: user.year,
      branch: user.branch,
      teamId: user.teamId?._id,
      team: user.teamId ? {
        id: user.teamId._id,
        teamName: user.teamId.teamName,
        teamCode: user.teamId.teamCode
      } : null,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    }
    
    return NextResponse.json({
      user: userData
    })
    
  } catch (error) {
    console.error('Get profile error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
})

// Update user profile
export const PUT = withAuth()(async (request) => {
  try {
    const user = request.user
    const updates = await request.json()
    
    // Fields that users can update themselves
    const allowedFields = ['name', 'phone', 'year', 'branch']
    
    // Only allow updating allowed fields
    const filteredUpdates = {}
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field]
      }
    })
    
    if (Object.keys(filteredUpdates).length === 0) {
      return NextResponse.json(
        { error: 'No valid fields to update' },
        { status: 400 }
      )
    }
    
    // Store previous values for audit
    const previousValues = {}
    Object.keys(filteredUpdates).forEach(field => {
      previousValues[field] = user[field]
    })
    
    // Update user
    Object.assign(user, filteredUpdates)
    await user.save()
    
    // Log the update
    await logAuditAction({
      userId: user._id,
      userRole: user.role,
      userName: user.name,
      action: 'profile_updated',
      resourceType: 'user',
      resourceId: user._id.toString(),
      details: { 
        updatedFields: Object.keys(filteredUpdates)
      },
      previousValues,
      newValues: filteredUpdates,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent')
    })
    
    return NextResponse.json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        year: user.year,
        branch: user.branch
      }
    })
    
  } catch (error) {
    console.error('Update profile error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
})
