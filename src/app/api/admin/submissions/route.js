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

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    console.log('Fetching submissions from database:', db.databaseName)
    
    // Get submissions directly from database
    const submissions = await db.collection('submissions').find({}).toArray()
    
    console.log('Found submissions:', submissions.length)
    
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
      { error: 'Failed to fetch submissions', details: error.message },
      { status: 500 }
    )
  }
}
