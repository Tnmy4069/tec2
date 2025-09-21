import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function POST(request) {
  try {
    // Connect to database
    await connectToDatabase()
    
    const { userId, newPassword } = await request.json()
    
    if (!userId || !newPassword) {
      return NextResponse.json({
        success: false,
        error: 'User ID and new password are required'
      }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({
        success: false,
        error: 'Password must be at least 6 characters long'
      }, { status: 400 })
    }
    
    // Find the user
    const user = await User.findById(userId)
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'User not found'
      }, { status: 404 })
    }

    // Update password (the User model's pre-save hook will hash it automatically)
    user.password = newPassword
    await user.save()
    
    return NextResponse.json({
      success: true,
      message: 'Password changed successfully',
      userId: userId
    }, { status: 200 })
    
  } catch (error) {
    console.error('Error changing password:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to change password',
      details: error.message
    }, { status: 500 })
  }
}
