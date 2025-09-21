import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export async function GET() {
  try {
    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('=== TEAMS DEBUG ===')
    
    // Get one team
    const team = await db.collection('teams').findOne({})
    console.log('Raw team data:', JSON.stringify(team, null, 2))
    
    if (team && team.members && team.members.length > 0) {
      const memberUserIds = team.members.map(m => {
        try {
          return typeof m.userId === 'string' ? new ObjectId(m.userId) : m.userId
        } catch (e) {
          console.error('Invalid userId:', m.userId)
          return null
        }
      }).filter(Boolean)
      
      console.log('Member user IDs to fetch:', memberUserIds.map(id => id.toString()))
      
      const users = await db.collection('users').find({
        _id: { $in: memberUserIds }
      }).toArray()
      
      console.log('Found users for members:', users.map(u => ({
        id: u._id.toString(),
        name: `${u.firstName || ''} ${u.lastName || ''}`.trim(),
        email: u.email,
        phone: u.phone
      })))
      
      // Transform members
      const transformedMembers = team.members.map(member => {
        const user = users.find(u => u._id.toString() === member.userId.toString())
        return {
          ...member,
          name: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'Unknown User',
          email: user?.email,
          phone: user?.phone,
          userId: member.userId
        }
      })
      
      console.log('Transformed members:', JSON.stringify(transformedMembers, null, 2))
      
      return NextResponse.json({
        debug: true,
        rawTeam: team,
        foundUsers: users.length,
        transformedMembers
      })
    }
    
    return NextResponse.json({ debug: true, message: 'No team or members found' })
  } catch (error) {
    console.error('Debug error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
