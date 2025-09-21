import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(request) {
  try {
    console.log('=== TEAMS API CALLED ===')
    
    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('Fetching teams from database:', db.databaseName)
    
    // Get teams directly from database to handle schema differences
    const teams = await db.collection('teams').find({}).toArray()
    
    console.log('Found teams:', teams.length)
    
    // Get all user IDs from teams to fetch user details
    const userIds = new Set()
    teams.forEach(team => {
      if (team.leaderId) {
        // Convert string to ObjectId if needed
        try {
          userIds.add(typeof team.leaderId === 'string' ? new ObjectId(team.leaderId) : team.leaderId)
        } catch (e) {
          console.warn('Invalid leaderId:', team.leaderId)
        }
      }
      if (team.members) {
        team.members.forEach(member => {
          if (member.userId) {
            try {
              userIds.add(typeof member.userId === 'string' ? new ObjectId(member.userId) : member.userId)
            } catch (e) {
              console.warn('Invalid userId:', member.userId)
            }
          }
        })
      }
    })
    
    console.log('User IDs to fetch:', Array.from(userIds).map(id => id.toString()))
    
    // Fetch user details for all referenced users
    const users = await db.collection('users').find({
      _id: { $in: Array.from(userIds) }
    }).toArray()
    
    console.log('Found users:', users.length)
    
    // Create a map of user ID to user details
    const userMap = new Map()
    users.forEach(user => {
      userMap.set(user._id.toString(), {
        id: user._id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
        email: user.email,
        phone: user.phone,
        role: user.role
      })
    })
    
    // Transform the data to match expected format with populated member details
    const transformedTeams = teams.map(team => ({
      id: team._id,
      name: team.name || team.teamName,
      leader: team.leaderId ? userMap.get(team.leaderId.toString()) : null,
      members: team.members ? team.members.map(member => ({
        ...member,
        name: member.userId ? userMap.get(member.userId.toString())?.name : member.name,
        email: member.userId ? userMap.get(member.userId.toString())?.email : member.email,
        phone: member.userId ? userMap.get(member.userId.toString())?.phone : member.phone,
        userId: member.userId
      })) : [],
      totalScore: team.totalScore || 0,
      status: team.status || (team.isActive ? 'active' : 'inactive'),
      createdAt: team.createdAt
    }))
    
    console.log('Transformed teams sample with members:', JSON.stringify(transformedTeams[0]?.members, null, 2))

    return NextResponse.json({ 
      teams: transformedTeams,
      total: transformedTeams.length 
    })
  } catch (error) {
    console.error('Error fetching teams:', error)
    return NextResponse.json(
      { error: 'Failed to fetch teams', details: error.message },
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
    const { teamName, teamCode, institute, maxMembers = 5 } = body

    if (!teamName || !teamCode) {
      return NextResponse.json(
        { error: 'Team name and team code are required' },
        { status: 400 }
      )
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    // Check if team code already exists
    const existingTeam = await db.collection('teams').findOne({ teamCode })
    if (existingTeam) {
      return NextResponse.json(
        { error: 'Team code already exists' },
        { status: 400 }
      )
    }

    // Create new team
    const newTeam = {
      teamName,
      teamCode,
      institute: institute || '',
      leaderId: null,
      members: [],
      maxMembers: parseInt(maxMembers) || 5,
      status: 'active',
      currentPhase: 1,
      totalScore: 0,
      phaseScores: {
        phase1: 0,
        phase2: 0,
        phase3: 0
      },
      submissions: [],
      achievements: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }

    const result = await db.collection('teams').insertOne(newTeam)
    
    return NextResponse.json({
      success: true,
      team: {
        id: result.insertedId,
        ...newTeam
      }
    })
  } catch (error) {
    console.error('Error creating team:', error)
    return NextResponse.json(
      { error: 'Failed to create team', details: error.message },
      { status: 500 }
    )
  }
}
