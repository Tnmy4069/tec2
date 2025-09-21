import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'
import { logAuditEvent } from '@/lib/auth'
import bcrypt from 'bcryptjs'

// Get all users (Admin/Super Admin only)
export async function GET(request) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 50
    const search = searchParams.get('search') || ''
    
    // Build query
    const query = {}
    if (role && role !== 'all') {
      query.role = role
    }
    
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ]
    }
    
    const skip = (page - 1) * limit
    
    const users = await User.find(query)
      .select('-password') // Exclude password
      .skip(skip)
      .limit(limit)
    
    const total = await User.countDocuments(query)
    
    console.log('✅ Found users:', users.length)

    // Transform users data
    const transformedUsers = users.map(user => {
      // Manually construct name from firstName and lastName
      const fullName = user.firstName && user.lastName ? 
        `${user.firstName} ${user.lastName}`.trim() : 
        user.firstName || user.lastName || 'Unknown User'
        
      return {
        _id: user._id,
        id: user._id,
        name: fullName,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        isActive: user.isActive,
        year: user.year,
        branch: user.branch,
        teamId: user.teamId,
        specialization: user.specialization,
        experience: user.experience,
        certifications: user.certifications,
        evaluationAreas: user.evaluationAreas,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    })
    
    return NextResponse.json({
      users: transformedUsers,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users', details: error.message },
      { status: 500 }
    )
  }
}

// Create new user (Super Admin only)
export async function POST(request) {
  try {
    await connectToDatabase()
    
    const userData = await request.json()
    
    // Validate required fields based on role
    const requiredFields = ['name', 'role']
    
    // Add email/phone requirements based on role
    if (userData.role === 'admin' || userData.role === 'evaluator') {
      requiredFields.push('email')
    } else if (userData.role === 'leader' || userData.role === 'member') {
      requiredFields.push('phone')
    }
    
    for (const field of requiredFields) {
      if (!userData[field]) {
        return NextResponse.json(
          { error: `${field} is required for ${userData.role} role` },
          { status: 400 }
        )
      }
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        userData.email ? { email: userData.email } : null,
        userData.phone ? { phone: userData.phone } : null
      ].filter(Boolean)
    })
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or phone already exists' },
        { status: 400 }
      )
    }
    
    // Create user object with all possible fields
    // Split the name into firstName and lastName
    const nameParts = userData.name.trim().split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''
    
    const newUserData = {
      firstName,
      lastName,
      email: userData.email || null,
      phone: userData.phone || null,
      password: userData.password || 'defaultPass123', // Will be hashed by pre-save middleware
      role: userData.role,
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      year: userData.year || null,
      branch: userData.branch || null,
      teamId: userData.teamId || null
    }
    
    // Add evaluator-specific fields if role is evaluator
    if (userData.role === 'evaluator') {
      newUserData.specialization = userData.specialization || ''
      newUserData.experience = userData.experience || 0
      newUserData.certifications = userData.certifications || []
      newUserData.evaluationAreas = userData.evaluationAreas || []
    }
    
    // Create user
    const newUser = new User(newUserData)
    await newUser.save()
    
    // Log user creation
    await logAuditEvent({
      userId: 'super-admin',
      userEmail: 'super-admin@system.com',
      action: 'CREATE',
      resourceType: 'USER',
      resourceId: newUser._id.toString(),
      details: `Created new ${userData.role}: ${userData.name} (${userData.email || userData.phone})`,
      ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
      userAgent: request.headers.get('user-agent') || 'unknown'
    })
    
    // Return user without password
    const { password, ...userWithoutPassword } = newUser.toObject()
    
    console.log('Created new user:', userWithoutPassword.email || userWithoutPassword.phone)
    
    return NextResponse.json(
      { 
        message: 'User created successfully',
        user: userWithoutPassword
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: 'Failed to create user', details: error.message },
      { status: 500 }
    )
  }
}
