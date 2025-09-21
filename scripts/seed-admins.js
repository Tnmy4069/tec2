import clientPromise from '../src/lib/mongodb.js'
import bcrypt from 'bcryptjs'

async function seedAdmins() {
  try {
    const client = await clientPromise
    const db = client.db('tec2025')
    const usersCollection = db.collection('users')

    // Create Super Admin
    const superAdminPassword = await bcrypt.hash('SuperAdmin123!', 12)
    const superAdmin = {
      name: 'Super Administrator',
      email: 'superadmin@tec2025.com',
      phone: '9999999999',
      year: 'N/A',
      branch: 'N/A',
      password: superAdminPassword,
      role: 'super_admin',
      teamCode: null,
      joinedAt: new Date(),
      isActive: true
    }

    // Create Admin
    const adminPassword = await bcrypt.hash('Admin123!', 12)
    const admin = {
      name: 'TEC Administrator',
      email: 'admin@tec2025.com',
      phone: '8888888888',
      year: 'N/A',
      branch: 'N/A',
      password: adminPassword,
      role: 'admin',
      teamCode: null,
      joinedAt: new Date(),
      isActive: true
    }

    // Create Evaluator
    const evaluatorPassword = await bcrypt.hash('Evaluator123!', 12)
    const evaluator = {
      name: 'TEC Evaluator',
      email: 'evaluator@tec2025.com',
      phone: '7777777777',
      year: 'N/A',
      branch: 'N/A',
      password: evaluatorPassword,
      role: 'evaluator',
      teamCode: null,
      joinedAt: new Date(),
      isActive: true
    }

    // Check if users already exist
    const existingSuperAdmin = await usersCollection.findOne({ email: 'superadmin@tec2025.com' })
    const existingAdmin = await usersCollection.findOne({ email: 'admin@tec2025.com' })
    const existingEvaluator = await usersCollection.findOne({ email: 'evaluator@tec2025.com' })

    if (!existingSuperAdmin) {
      await usersCollection.insertOne(superAdmin)
      console.log('✅ Super Admin created: superadmin@tec2025.com / SuperAdmin123!')
    } else {
      console.log('⚠️ Super Admin already exists')
    }

    if (!existingAdmin) {
      await usersCollection.insertOne(admin)
      console.log('✅ Admin created: admin@tec2025.com / Admin123!')
    } else {
      console.log('⚠️ Admin already exists')
    }

    if (!existingEvaluator) {
      await usersCollection.insertOne(evaluator)
      console.log('✅ Evaluator created: evaluator@tec2025.com / Evaluator123!')
    } else {
      console.log('⚠️ Evaluator already exists')
    }

    console.log('\n🎉 Admin seeding completed!')
    console.log('\nLogin Credentials:')
    console.log('👑 Super Admin: superadmin@tec2025.com / SuperAdmin123! (Email Login)')
    console.log('🛠️  Admin: admin@tec2025.com / Admin123! (Email Login)')
    console.log('📋 Evaluator: evaluator@tec2025.com / Evaluator123! (Email Login)')
    console.log('\n📱 Phone Login (for Leaders/Members):')
    console.log('• You can create Leaders/Members via registration with phone numbers')

  } catch (error) {
    console.error('❌ Error seeding admins:', error)
  } finally {
    process.exit(0)
  }
}

seedAdmins()
