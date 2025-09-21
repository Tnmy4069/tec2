import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET() {
  try {
    // Connect to database
    await connectToDatabase()
    
    // Fetch all users from database
    const users = await User.find({})
      .select('-password') // Exclude password field for security
      .sort({ createdAt: -1 }) // Sort by newest first
      .lean() // Return plain objects for better performance
    
    return NextResponse.json({
      success: true,
      count: users.length,
      users: users
    }, { status: 200 })
    
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch users from database',
      details: error.message
    }, { status: 500 })
  }
}
