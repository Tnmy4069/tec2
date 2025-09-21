import { NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import User from '@/lib/models/User'
import { logAuditEvent } from '@/lib/auth'

export async function POST(request) {
  try {
    await dbConnect()
    
    const body = await request.json()
    const {
      teamCode,
      name,
      phone,
      email,
      year,
      branch,
      password
    } = body

    // Validate required fields
    if (!teamCode || !name || !phone || !email || !year || !branch || !password) {
      return NextResponse.json(
        { message: 'All required fields must be filled' },
        { status: 400 }
      )
    }

    // Find the team leader to get team name
    const teamLeader = await User.findOne({ 
      role: 'LEADER',
      team: { $exists: true }
    })

    if (!teamLeader) {
      return NextResponse.json(
        { message: 'Invalid team code' },
        { status: 400 }
      )
    }

    // Check if phone or email already exists
    const existingUser = await User.findOne({ 
      $or: [
        { phone },
        { email: email.toLowerCase() }
      ]
    })
    
    if (existingUser) {
      const field = existingUser.phone === phone ? 'Phone number' : 'Email'
      return NextResponse.json(
        { message: `${field} already registered` },
        { status: 400 }
      )
    }

    // Check team member limit (assuming max 5 members per team)
    const teamMemberCount = await User.countDocuments({ 
      team: teamLeader.team,
      role: { $in: ['LEADER', 'MEMBER'] }
    })

    if (teamMemberCount >= 5) {
      return NextResponse.json(
        { message: 'Team is full. Maximum 5 members allowed.' },
        { status: 400 }
      )
    }

    // Create the member user
    const member = new User({
      name,
      phone,
      email: email.toLowerCase(),
      password,
      role: 'MEMBER',
      status: 'ACTIVE',
      team: teamLeader.team,
      profile: {
        major: branch,
        year
      }
    })

    await member.save()

    // Log audit event
    await logAuditEvent(member._id.toString(), 'USER_REGISTERED', {
      role: 'MEMBER',
      team: teamLeader.team,
      phone,
      email
    })

    return NextResponse.json({
      message: 'Member registered successfully',
      teamName: teamLeader.team,
      memberName: name
    })

  } catch (error) {
    console.error('Member registration error:', error)
    
    if (error.code === 11000) {
      const field = error.message.includes('phone') ? 'Phone number' : 'Email'
      return NextResponse.json(
        { message: `${field} already registered` },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      { message: 'Registration failed. Please try again.' },
      { status: 500 }
    )
  }
}
