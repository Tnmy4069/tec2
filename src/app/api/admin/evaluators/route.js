import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import User from '@/lib/models/User'
import bcrypt from 'bcryptjs'

export async function GET(request) {
  try {
    // Get user info from middleware-set headers
    const userId = request.headers.get('user-id')
    const userRole = request.headers.get('user-role')
    
    if (!userId || !['super_admin', 'admin'].includes(userRole)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()
    
    // Get all evaluators
    const evaluators = await User.find({ role: 'evaluator' })
      .select('-password')
      .sort({ createdAt: -1 })
    
    return NextResponse.json({ evaluators })

  } catch (error) {
    console.error('Error fetching evaluators:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    // Get user info from middleware-set headers
    const userId = request.headers.get('user-id')
    const userRole = request.headers.get('user-role')
    
    if (!userId || !['super_admin', 'admin'].includes(userRole)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { firstName, lastName, email, password, specialization, department } = body

    // Validate required fields
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    // Check if email already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create evaluator
    const evaluator = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: 'evaluator',
      specialization: specialization || '',
      department: department || '',
      isActive: true,
      createdBy: userId
    })

    await evaluator.save()

    // Return evaluator data without password
    const evaluatorData = evaluator.toObject()
    delete evaluatorData.password

    return NextResponse.json({
      message: 'Evaluator created successfully',
      evaluator: evaluatorData
    }, { status: 201 })

  } catch (error) {
    console.error('Error creating evaluator:', error)
    
    if (error.code === 11000) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request) {
  try {
    // Get user info from middleware-set headers
    const userId = request.headers.get('user-id')
    const userRole = request.headers.get('user-role')
    
    if (!userId || !['super_admin', 'admin'].includes(userRole)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { evaluatorId, firstName, lastName, email, specialization, department, isActive } = body

    if (!evaluatorId) {
      return NextResponse.json(
        { error: 'Evaluator ID is required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    // Find and update evaluator
    const evaluator = await User.findById(evaluatorId)
    if (!evaluator || evaluator.role !== 'evaluator') {
      return NextResponse.json(
        { error: 'Evaluator not found' },
        { status: 404 }
      )
    }

    // Update fields
    if (firstName) evaluator.firstName = firstName
    if (lastName) evaluator.lastName = lastName
    if (email) evaluator.email = email
    if (specialization !== undefined) evaluator.specialization = specialization
    if (department !== undefined) evaluator.department = department
    if (isActive !== undefined) evaluator.isActive = isActive

    await evaluator.save()

    // Return updated evaluator data without password
    const evaluatorData = evaluator.toObject()
    delete evaluatorData.password

    return NextResponse.json({
      message: 'Evaluator updated successfully',
      evaluator: evaluatorData
    })

  } catch (error) {
    console.error('Error updating evaluator:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request) {
  try {
    // Get user info from middleware-set headers
    const userId = request.headers.get('user-id')
    const userRole = request.headers.get('user-role')
    
    if (!userId || !['super_admin', 'admin'].includes(userRole)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const evaluatorId = searchParams.get('id')

    if (!evaluatorId) {
      return NextResponse.json(
        { error: 'Evaluator ID is required' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    // Find and delete evaluator
    const evaluator = await User.findById(evaluatorId)
    if (!evaluator || evaluator.role !== 'evaluator') {
      return NextResponse.json(
        { error: 'Evaluator not found' },
        { status: 404 }
      )
    }

    await User.findByIdAndDelete(evaluatorId)

    return NextResponse.json({
      message: 'Evaluator deleted successfully'
    })

  } catch (error) {
    console.error('Error deleting evaluator:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
