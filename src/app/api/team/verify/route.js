import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import Team from '@/lib/models/Team'

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const teamCode = searchParams.get('code')

    if (!teamCode) {
      return NextResponse.json(
        { message: 'Team code is required' },
        { status: 400 }
      )
    }

    // Connect to MongoDB
    await connectToDatabase()
    
    // Find team by code
    const team = await Team.findOne({ teamCode, status: 'active' })
      .select('teamName institute teamCode members')
      .populate('members.userId', 'name')

    if (!team) {
      return NextResponse.json(
        { message: 'Invalid team code or team not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      message: 'Team verified successfully',
      team: {
        teamName: team.teamName,
        institute: team.institute,
        teamCode: team.teamCode,
        memberCount: team.members.length
      }
    }, { status: 200 })

  } catch (error) {
    console.error('Error verifying team:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}
