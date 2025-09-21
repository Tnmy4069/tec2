import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'

export async function GET(request) {
  try {
    console.log('=== DATABASE TEST START ===')
    
    const mongoose = await connectToDatabase()
    console.log('Connected to mongoose')
    
    const db = mongoose.connection.db
    console.log('Got database reference:', db.databaseName)
    
    // Test basic collection access
    const collections = await db.listCollections().toArray()
    console.log('Collections found:', collections.map(c => c.name))
    
    // Test counting documents
    const teamCount = await db.collection('teams').countDocuments()
    console.log('Team count:', teamCount)
    
    const userCount = await db.collection('users').countDocuments()
    console.log('User count:', userCount)
    
    // Test finding documents
    const sampleTeam = await db.collection('teams').findOne()
    console.log('Sample team:', sampleTeam)
    
    console.log('=== DATABASE TEST END ===')
    
    return NextResponse.json({
      success: true,
      database: db.databaseName,
      collections: collections.map(c => c.name),
      counts: {
        teams: teamCount,
        users: userCount
      },
      sampleTeam
    })
  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json(
      { error: 'Database test failed', details: error.message, stack: error.stack },
      { status: 500 }
    )
  }
}
