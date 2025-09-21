import { NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request) {
  try {
    // Skip auth verification for debugging
    const mongoose = await import('mongoose')
    
    // Connect directly using the URI
    const uri = "mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/tec2025?retryWrites=true&w=majority&appName=Cluster0"
    
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri)
    }
    
    const db = mongoose.connection.db
    
    const collections = await db.listCollections().toArray()
    const stats = {}
    
    for (const collection of collections) {
      const count = await db.collection(collection.name).countDocuments()
      stats[collection.name] = count
    }
    
    // Get sample data
    const teamsData = await db.collection('teams').find({}).limit(2).toArray()
    const usersData = await db.collection('users').find({}).limit(2).toArray()
    
    return NextResponse.json({ 
      message: 'Database connection successful',
      database: db.databaseName,
      connectionState: mongoose.connection.readyState,
      collections: stats,
      sampleTeams: teamsData,
      sampleUsers: usersData
    })
  } catch (error) {
    console.error('Database test error:', error)
    return NextResponse.json(
      { error: 'Database connection failed', details: error.message, stack: error.stack },
      { status: 500 }
    )
  }
}
