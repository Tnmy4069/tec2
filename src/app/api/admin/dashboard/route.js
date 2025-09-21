import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request) {
  try {
    // Get user info from middleware-set headers
    const userId = request.headers.get('user-id')
    const userRole = request.headers.get('user-role')
    
    if (!userId || !['super_admin', 'admin'].includes(userRole)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('Connected to database:', db.databaseName)
    
    // Get data directly from database collections
    const totalTeams = await db.collection('teams').countDocuments()
    const totalUsers = await db.collection('users').countDocuments()
    const totalEvaluators = await db.collection('users').countDocuments({ role: 'evaluator' })
    const totalSubmissions = await db.collection('submissions').countDocuments()
    const pendingSubmissions = await db.collection('submissions').countDocuments({ status: 'pending' })
    const evaluatedSubmissions = await db.collection('submissions').countDocuments({ status: 'evaluated' })
    const totalTasks = await db.collection('tasks').countDocuments()

    // Get recent activity
    const recentSubmissions = await db.collection('submissions')
      .find({})
      .sort({ submittedAt: -1 })
      .limit(5)
      .toArray()

    const stats = {
      totalTeams,
      totalParticipants: totalUsers,
      totalEvaluators,
      totalSubmissions,
      pendingSubmissions,
      evaluatedSubmissions,
      totalTasks
    }

    console.log('Dashboard stats:', stats)

    return NextResponse.json({
      stats,
      recentActivity: recentSubmissions.map(sub => ({
        id: sub._id,
        type: 'submission',
        description: `New submission: ${sub.content?.substring(0, 50)}...`,
        timestamp: sub.submittedAt,
        status: sub.status
      }))
    })
  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data', details: error.message },
      { status: 500 }
    )
  }
}
