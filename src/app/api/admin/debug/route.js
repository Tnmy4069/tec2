import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'

export async function GET(request) {
  try {
    await connectToDatabase()
    
    // Get data directly from database collections
    const db = global.mongoose.connection.db
    
    const collections = await db.listCollections().toArray()
    const stats = {}
    
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments()
      stats[collection.name] = count
    }
    
    return NextResponse.json({ 
      message: 'Database connection successful',
      database: db.databaseName,
      collections: stats
    })
  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json(
      { error: 'Database connection failed', details: error.message },
      { status: 500 }
    )
  }
}
