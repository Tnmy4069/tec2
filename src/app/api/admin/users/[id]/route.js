import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'
import { logAuditEvent } from '@/lib/auth'

// Get specific user
export async function GET(request, { params }) {
  try {
    await connectToDatabase()
    
    const { id } = await params
    
    const user = await User.findById(id).select('-password')
    
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ user })
    
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Update user
export async function PUT(request, { params }) {
  try {
    await connectToDatabase()
    
    const { id } = await params
    const updates = await request.json()
    
    if (!id || id === 'undefined') {
      return NextResponse.json(
        { error: 'Invalid user ID provided' },
        { status: 400 }
      )
    }
    
    const user = await User.findById(id)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    // Store previous values for audit
    const previousValues = {}
    const allowedFields = [
      'firstName', 'lastName', 'email', 'phone', 'role', 'year', 'branch', 'isActive',
      'teamId', 'specialization', 'experience', 'certifications', 'evaluationAreas'
    ]
    
    // Handle name field specially - split into firstName and lastName
    if (updates.name && updates.name !== user.name) {
      const nameParts = updates.name.trim().split(' ')
      const firstName = nameParts[0] || ''
      const lastName = nameParts.slice(1).join(' ') || ''
      
      if (firstName !== user.firstName) {
        previousValues.firstName = user.firstName
        user.firstName = firstName
      }
      if (lastName !== user.lastName) {
        previousValues.lastName = user.lastName
        user.lastName = lastName
      }
    }
    
    allowedFields.forEach(field => {
      if (field !== 'firstName' && field !== 'lastName' && updates[field] !== undefined && updates[field] !== user[field]) {
        previousValues[field] = user[field]
        user[field] = updates[field]
      }
    })
    
    // Handle password update separately
    if (updates.password && updates.password.trim() !== '') {
      previousValues.password = 'hidden'
      // Password will be hashed by the pre-save middleware
      user.password = updates.password
    }
    
    if (Object.keys(previousValues).length === 0) {
      return NextResponse.json(
        { error: 'No changes detected' },
        { status: 400 }
      )
    }
    
    await user.save()
    
    // Log the update - skip for system users since they don't have proper ObjectIds
    // Create a special audit log entry without userId for system actions
    if (user.email !== 'super-admin@system.com') {
      await logAuditEvent(user._id, 'user_updated', {
        resourceType: 'user',
        resourceId: user._id.toString(),
        details: `Updated user: ${user.firstName} ${user.lastName} - Fields: ${Object.keys(previousValues).join(', ')}`,
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
        userName: `${user.firstName} ${user.lastName}`,
        role: user.role
      });
    }
    
    // Return user without password
    const { password, ...userResponse } = user.toObject()
    
    return NextResponse.json({
      message: 'User updated successfully',
      user: userResponse
    })
    
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}

// Delete user
export async function DELETE(request, { params }) {
  try {
    await connectToDatabase()
    
    const { id } = await params
    
    const user = await User.findById(id)
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }
    
    // Store user info for audit before deletion
    const deletedUserInfo = {
      email: user.email,
      phone: user.phone,
      role: user.role,
      name: user.name
    }
    
    await User.findByIdAndDelete(id)
    
    // Log user deletion
    await logAuditEvent({
      userId: 'super-admin',
      userEmail: 'super-admin@system.com',
      action: 'DELETE',
      resourceType: 'USER',
      resourceId: id,
      details: `Deleted user: ${deletedUserInfo.name || deletedUserInfo.email || deletedUserInfo.phone} (${deletedUserInfo.role})`,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })
    
    return NextResponse.json({
      message: 'User deleted successfully',
      deletedUser: deletedUserInfo
    })
    
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  }
}
