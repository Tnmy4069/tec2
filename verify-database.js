import mongoose from 'mongoose'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const MONGODB_URI = process.env.MONGODB_URI

async function verifyDatabase() {
  try {
    console.log('🔍 Verifying database connection and data...')
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB:', mongoose.connection.db.databaseName)
    
    // Check collections
    const collections = await mongoose.connection.db.listCollections().toArray()
    console.log('\n📁 Available collections:')
    collections.forEach(col => console.log(`   - ${col.name}`))
    
    // Count documents
    const stats = {}
    for (const col of collections) {
      const count = await mongoose.connection.db.collection(col.name).countDocuments()
      stats[col.name] = count
    }
    
    console.log('\n📊 Document counts:')
    Object.entries(stats).forEach(([name, count]) => {
      console.log(`   - ${name}: ${count} documents`)
    })
    
    // Test specific collections
    console.log('\n🧪 Testing specific data...')
    
    // Users
    const users = await mongoose.connection.db.collection('users').find({}).toArray()
    console.log(`   - Found ${users.length} users`)
    console.log(`   - Roles: ${[...new Set(users.map(u => u.role))].join(', ')}`)
    
    // Teams
    const teams = await mongoose.connection.db.collection('teams').find({}).toArray()
    console.log(`   - Found ${teams.length} teams`)
    if (teams.length > 0) {
      console.log(`   - Team names: ${teams.map(t => t.name).join(', ')}`)
    }
    
    // Tasks
    const tasks = await mongoose.connection.db.collection('tasks').find({}).toArray()
    console.log(`   - Found ${tasks.length} tasks`)
    if (tasks.length > 0) {
      console.log(`   - Categories: ${[...new Set(tasks.map(t => t.category))].join(', ')}`)
    }
    
    // Submissions
    const submissions = await mongoose.connection.db.collection('submissions').find({}).toArray()
    console.log(`   - Found ${submissions.length} submissions`)
    const evaluatedCount = submissions.filter(s => s.status === 'evaluated').length
    const pendingCount = submissions.filter(s => s.status === 'pending').length
    console.log(`   - Evaluated: ${evaluatedCount}, Pending: ${pendingCount}`)
    
    // Audit logs
    const auditLogs = await mongoose.connection.db.collection('auditlogs').find({}).toArray()
    console.log(`   - Found ${auditLogs.length} audit logs`)
    
    console.log('\n✅ Database verification completed successfully!')
    
  } catch (error) {
    console.error('❌ Error verifying database:', error)
  } finally {
    await mongoose.disconnect()
    console.log('✅ Disconnected from MongoDB')
  }
}

verifyDatabase()
