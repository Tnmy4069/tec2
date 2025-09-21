import { NextResponse } from 'next/server'
import dbConnect from '@/lib/db'
import User from '@/lib/models/User'
import { logAuditEvent } from '@/lib/auth'

export async function POST(request) {
  try {
    await dbConnect()
    
    const body = await request.json()
    const {
      teamName,
      leaderName,
      leaderPhone,
      leaderEmail,
      instituteName,
      city,
      year,
      branch,
      instagramLink,
      linkedinLink,
      password
    } = body

    // Validate required fields
    if (!teamName || !leaderName || !leaderPhone || !leaderEmail || 
        !instituteName || !city || !year || !branch || !password) {
      return NextResponse.json(
        { message: 'All required fields must be filled' },
        { status: 400 }
      )
    }

    // Check if phone or email already exists
    const existingUser = await User.findOne({ 
      $or: [
        { phone: leaderPhone },
        { email: leaderEmail.toLowerCase() }
      ]
    })
    
    if (existingUser) {
      const field = existingUser.phone === leaderPhone ? 'Phone number' : 'Email'
      return NextResponse.json(
        { message: `${field} already registered` },
        { status: 400 }
      )
    }

    // Check if team name already exists
    const existingTeam = await User.findOne({ team: teamName })
    if (existingTeam) {
      return NextResponse.json(
        { message: 'Team name already taken' },
        { status: 400 }
      )
    }

    // Create the leader user
    const leader = new User({
      name: leaderName,
      phone: leaderPhone,
      email: leaderEmail.toLowerCase(),
      password,
      role: 'LEADER',
      status: 'ACTIVE',
      team: teamName,
      profile: {
        university: instituteName,
        major: branch,
        year,
        linkedin: linkedinLink,
        bio: `Team Leader of ${teamName} from ${instituteName}, ${city}`
      }
    })

    await leader.save()

    // Log audit event
    await logAuditEvent(leader._id.toString(), 'USER_REGISTERED', {
      role: 'LEADER',
      team: teamName,
      phone: leaderPhone,
      email: leaderEmail
    })

    return NextResponse.json({
      message: 'Team leader registered successfully',
      teamName,
      leaderName,
      teamCode: `TEAM_${teamName.toUpperCase().replace(/\s+/g, '_')}_${Date.now().toString().slice(-6)}`
    })

  } catch (error) {
    console.error('Leader registration error:', error)
    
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
