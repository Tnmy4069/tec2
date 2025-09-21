import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import { getUserFromToken } from '@/lib/auth'

// Get leaderboard visibility status
export async function GET(request) {
  try {
    const user = await getUserFromToken(request)
    if (!user || !['super_admin', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    // Get or create settings document
    let settings = await db.collection('settings').findOne({ type: 'leaderboard' })
    
    if (!settings) {
      // Create default settings
      settings = {
        type: 'leaderboard',
        visible: true,
        updatedAt: new Date(),
        updatedBy: user.userId
      }
      await db.collection('settings').insertOne(settings)
    }

    return NextResponse.json({ visible: settings.visible })
  } catch (error) {
    console.error('Error getting leaderboard visibility:', error)
    return NextResponse.json(
      { error: 'Failed to get leaderboard visibility', details: error.message },
      { status: 500 }
    )
  }
}

// Toggle leaderboard visibility
export async function POST(request) {
  try {
    const user = await getUserFromToken(request)
    if (!user || !['super_admin', 'admin'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const mongoose = await connectToDatabase()
    const db = mongoose.connection.db
    
    const body = await request.json()
    const { visible } = body
    
    // Update or create settings
    const result = await db.collection('settings').updateOne(
      { type: 'leaderboard' },
      {
        $set: {
          visible: visible !== undefined ? visible : true,
          updatedAt: new Date(),
          updatedBy: user.userId
        }
      },
      { upsert: true }
    )
    
    console.log('Leaderboard visibility updated:', { visible, user: user.email })

    return NextResponse.json({ 
      message: 'Leaderboard visibility updated successfully',
      visible: visible !== undefined ? visible : true 
    })
  } catch (error) {
    console.error('Error toggling leaderboard visibility:', error)
    return NextResponse.json(
      { error: 'Failed to toggle leaderboard visibility', details: error.message },
      { status: 500 }
    )
  }
}
