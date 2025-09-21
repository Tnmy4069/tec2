import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET(request) {
  try {
    console.log('=== PUBLIC TEAMS API CALLED ===')
    
    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('Fetching teams from database:', db.databaseName)
    
    // Get teams directly from database
    const teams = await db.collection('teams').find({}).toArray()
    console.log('Found teams:', teams.length)
    
    // Get all user IDs from teams to fetch user details
    const userIds = new Set()
    teams.forEach(team => {
      if (team.leaderId) {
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
    
    // Fetch user details
    const users = await db.collection('users').find({
      _id: { $in: Array.from(userIds) }
    }).toArray()
    
    console.log('Found users:', users.length)
    
    // Create user map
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
    
    // Transform teams with populated member details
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
    
    console.log('✅ SUCCESS - Transformed team members with names!')
    console.log('Sample member names:', transformedTeams[0]?.members?.map(m => m.name))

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
