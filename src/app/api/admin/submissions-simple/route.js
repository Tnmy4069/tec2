import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request) {
  try {
    // Verify admin authentication
    const user = await getUserFromToken(request)
    if (!user || !['super_admin', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectToDatabase()
    
    // Get submissions directly from database
    const db = global.mongoose.connection.db
    const submissions = await db.collection('submissions').find({}).toArray()
    
    // Transform the data to match expected format
    const transformedSubmissions = submissions.map(submission => ({
      id: submission._id,
      task: submission.task,
      team: submission.team,
      submittedBy: submission.submittedBy,
      content: submission.content,
      score: submission.score,
      status: submission.status,
      submittedAt: submission.submittedAt,
      evaluatedAt: submission.evaluatedAt,
      feedback: submission.feedback
    }))

    return NextResponse.json({ 
      submissions: transformedSubmissions,
      total: transformedSubmissions.length 
    })
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    )
  }
}
