import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { getUserFromToken } from '@/lib/auth'
import bcrypt from 'bcrypt'

// Get all users (Admin/Super Admin only)
export async function GET(request) {
  try {
    // Verify admin authentication
    const user = await getUserFromToken(request)
    if (!user || !['super_admin', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('Fetching users from database:', db.databaseName)
    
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
    
    const users = await db.collection('users')
      .find(query, { projection: { password: 0 } }) // Exclude password
      .skip(skip)
      .limit(limit)
      .toArray()
    
    const total = await db.collection('users').countDocuments(query)
    
    console.log('Found users:', users.length)
    
    // Transform users data
    const transformedUsers = users.map(user => ({
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }))
    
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
    // Verify super admin authentication
    const user = await getUserFromToken(request)
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 })
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    const userData = await request.json()
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'email', 'password', 'role']
    for (const field of requiredFields) {
      if (!userData[field]) {
        return NextResponse.json(
          { error: `${field} is required` },
          { status: 400 }
        )
      }
    }
    
    // Check if user already exists
    const existingUser = await db.collection('users').findOne({
      $or: [
        { email: userData.email },
        { phone: userData.phone }
      ]
    })
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or phone already exists' },
        { status: 400 }
      )
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10)
    
    // Create user object
    const newUser = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone || null,
      password: hashedPassword,
      role: userData.role,
      isActive: userData.isActive !== undefined ? userData.isActive : true,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    // Insert user
    const result = await db.collection('users').insertOne(newUser)
    
    // Return user without password
    const { password, ...userWithoutPassword } = newUser
    userWithoutPassword.id = result.insertedId
    
    console.log('Created new user:', userWithoutPassword.email)
    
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
