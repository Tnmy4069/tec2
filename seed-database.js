import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

// Import the actual models instead of defining inline schemas
import User from './src/lib/models/User.js'
import Team from './src/lib/models/Team.js'  
import { Task, Submission } from './src/lib/models/Task.js'
import AuditLog from './src/lib/models/AuditLog.js'

async function seedDatabase() {
  try {
    console.log('🚀 Starting database seeding...')
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log('✅ Connected to MongoDB:', mongoose.connection.db.databaseName)
    
    // Clear existing data
    console.log('🧹 Clearing existing data...')
    await User.deleteMany({})
    await Team.deleteMany({})
    await Task.deleteMany({})
    await Submission.deleteMany({})
    await AuditLog.deleteMany({})
    
    // Create users
    console.log('👥 Creating users...')
    const plainPassword = 'password123'
    const adminPlainPassword = 'SuperAdmin123!'
    
    const users = await User.create([
      {
        email: 'superadmin@tec2025.com',
        password: adminPlainPassword,
        role: 'super_admin',
        firstName: 'Super',
        lastName: 'Admin',
        isActive: true
      },
      {
        email: 'admin@tec2025.com',
        password: adminPlainPassword,
        role: 'admin',
        firstName: 'Admin',
        lastName: 'User',
        isActive: true
      },
      {
        email: 'evaluator1@tec2025.com',
        password: plainPassword,
        role: 'evaluator',
        firstName: 'Dr. Alice',
        lastName: 'Smith',
        specialization: 'Software Engineering & Web Development',
        department: 'Computer Science',
        isActive: true
      },
      {
        email: 'evaluator2@tec2025.com',
        password: plainPassword,
        role: 'evaluator',
        firstName: 'Prof. Bob',
        lastName: 'Johnson',
        specialization: 'AI/ML & Data Science',
        department: 'Information Technology',
        isActive: true
      },
      {
        phone: '+1234567890',
        password: plainPassword,
        role: 'leader',
        firstName: 'John',
        lastName: 'Smith',
        isActive: true
      },
      {
        phone: '+0987654321',
        password: plainPassword,
        role: 'leader',
        firstName: 'Jane',
        lastName: 'Doe',
        isActive: true
      },
      {
        phone: '+1122334455',
        password: plainPassword,
        role: 'member',
        firstName: 'Mike',
        lastName: 'Johnson',
        isActive: true
      },
      {
        phone: '+5566778899',
        password: plainPassword,
        role: 'member',
        firstName: 'Sarah',
        lastName: 'Wilson',
        isActive: true
      },
      {
        phone: '+2233445566',
        password: plainPassword,
        role: 'member',
        firstName: 'David',
        lastName: 'Brown',
        isActive: true
      },
      {
        phone: '+7788990011',
        password: plainPassword,
        role: 'member',
        firstName: 'Emily',
        lastName: 'Davis',
        isActive: true
      }
    ])
    console.log(`✅ Created ${users.length} users`)
    
    // Get leaders and members
    const leaders = users.filter(u => u.role === 'leader')
    const members = users.filter(u => u.role === 'member')
    
    // Create teams
    console.log('🏆 Creating teams...')
    const teams = await Team.create([
      {
        teamName: 'Tech Innovators',
        teamCode: 'TI2025',
        institute: 'Technical University',
        leaderId: leaders[0]._id,
        members: [
          { userId: leaders[0]._id, role: 'leader' },
          { userId: members[0]._id, role: 'member' },
          { userId: members[1]._id, role: 'member' }
        ],
        currentPhase: 2,
        status: 'active'
      },
      {
        teamName: 'Code Warriors',
        teamCode: 'CW2025', 
        institute: 'Engineering College',
        leaderId: leaders[1]._id,
        members: [
          { userId: leaders[1]._id, role: 'leader' },
          { userId: members[2]._id, role: 'member' },
          { userId: members[3]._id, role: 'member' }
        ],
        currentPhase: 2,
        status: 'active'
      },
      {
        teamName: 'Digital Pioneers',
        teamCode: 'DP2025',
        institute: 'Computer Science Institute', 
        leaderId: leaders[0]._id, // Can have multiple teams
        members: [
          { userId: leaders[0]._id, role: 'leader' }
        ],
        currentPhase: 1,
        status: 'active'
      }
    ])
    console.log(`✅ Created ${teams.length} teams`)
    
    // Create tasks
    console.log('📋 Creating tasks...')
    const tasks = await Task.create([
      {
        title: 'Technical Challenge 1: Web Development',
        description: 'Build a responsive web application using modern frameworks and best practices. Include user authentication, data management, and a clean UI.',
        phase: 1,
        maxScore: 100,
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        instructions: 'Submit your complete source code along with deployment instructions.',
        requirements: ['Responsive design', 'User authentication', 'Database integration'],
        submissionFormat: 'code',
        createdBy: users[1]._id // admin
      },
      {
        title: 'Innovation Pitch: Future Technology',
        description: 'Present an innovative solution to a real-world problem using emerging technologies. Include market research and implementation strategy.',
        phase: 2,
        maxScore: 100,
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        instructions: 'Create a presentation and submit supporting documents.',
        requirements: ['Market analysis', 'Technical feasibility', 'Business model'],
        submissionFormat: 'presentation',
        createdBy: users[1]._id
      },
      {
        title: 'Technical Challenge 2: API Development',
        description: 'Design and implement a RESTful API with proper documentation, error handling, and security measures.',
        phase: 1,
        maxScore: 100,
        deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        instructions: 'Submit API documentation and source code.',
        requirements: ['RESTful design', 'Authentication', 'Error handling', 'Documentation'],
        submissionFormat: 'code',
        createdBy: users[1]._id
      },
      {
        title: 'Presentation: Project Demo',
        description: 'Demonstrate your project with a comprehensive presentation including technical details and business impact.',
        phase: 3,
        maxScore: 100,
        deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        instructions: 'Prepare a 15-minute presentation with live demo.',
        requirements: ['Live demonstration', 'Technical explanation', 'Impact assessment'],
        submissionFormat: 'presentation',
        createdBy: users[1]._id
      },
      {
        title: 'Technical Challenge 3: Database Design',
        description: 'Design and implement a scalable database solution with proper normalization and optimization.',
        phase: 2,
        maxScore: 100,
        deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000), // 12 days from now
        instructions: 'Submit database schema and implementation scripts.',
        requirements: ['Normalized design', 'Performance optimization', 'Data integrity'],
        submissionFormat: 'document',
        createdBy: users[1]._id
      }
    ])
    console.log(`✅ Created ${tasks.length} tasks`)
    
    // Create submissions
    console.log('📝 Creating submissions...')
    const submissions = await Submission.create([
      {
        taskId: tasks[0]._id,
        teamId: teams[0]._id,
        submittedBy: leaders[0]._id,
        textContent: 'Our web application features a modern React frontend with Next.js, implementing user authentication via JWT tokens, a MongoDB database for data persistence, and a responsive design that works across all devices. We have integrated real-time notifications and implemented comprehensive error handling.',
        status: 'evaluated',
        evaluation: {
          score: 95,
          feedback: 'Excellent work! Great implementation of modern web technologies with clean code structure.',
          evaluatedBy: users[2]._id, // evaluator1
          evaluatedAt: new Date()
        }
      },
      {
        taskId: tasks[1]._id,
        teamId: teams[1]._id,
        submittedBy: leaders[1]._id,
        textContent: 'Our innovation focuses on sustainable technology solutions for urban environments. We propose an IoT-based smart city platform that optimizes energy consumption, reduces waste, and improves quality of life through real-time data analytics and machine learning algorithms.',
        status: 'evaluated',
        evaluation: {
          score: 88,
          feedback: 'Innovative concept with strong market potential. Consider expanding on the implementation timeline.',
          evaluatedBy: users[3]._id, // evaluator2
          evaluatedAt: new Date()
        }
      },
      {
        taskId: tasks[2]._id,
        teamId: teams[0]._id,
        submittedBy: members[0]._id,
        textContent: 'We have developed a comprehensive RESTful API using Node.js and Express.js, featuring proper endpoint structure, authentication middleware, input validation, error handling, and comprehensive Swagger documentation. The API includes rate limiting and security headers.',
        status: 'evaluated',
        evaluation: {
          score: 92,
          feedback: 'Well-structured API with excellent documentation. Good security practices implemented.',
          evaluatedBy: users[2]._id, // evaluator1
          evaluatedAt: new Date()
        }
      },
      {
        taskId: tasks[0]._id,
        teamId: teams[1]._id,
        submittedBy: leaders[1]._id,
        textContent: 'Our team has built a progressive web application using Vue.js with Nuxt.js framework. The application features offline capability, push notifications, and optimized performance with lazy loading and code splitting.',
        status: 'evaluated',
        evaluation: {
          score: 90,
          feedback: 'Great use of PWA technologies. Performance optimization is well implemented.',
          evaluatedBy: users[3]._id, // evaluator2
          evaluatedAt: new Date()
        }
      },
      {
        taskId: tasks[2]._id,
        teamId: teams[2]._id,
        submittedBy: leaders[0]._id,
        textContent: 'Our API solution implements GraphQL alongside REST endpoints, providing flexible data querying capabilities. We have included comprehensive testing suites and CI/CD pipeline integration.',
        status: 'submitted'
      },
      {
        taskId: tasks[3]._id,
        teamId: teams[0]._id,
        submittedBy: members[1]._id,
        textContent: 'Preparing presentation materials for our project demonstration. Will include live demo, technical architecture overview, and business case analysis.',
        status: 'submitted'
      }
    ])
    console.log(`✅ Created ${submissions.length} submissions`)
    
    // Create audit logs
    console.log('📊 Creating audit logs...')
    const auditLogs = await AuditLog.create([
      {
        userId: users[0]._id,
        userRole: users[0].role,
        userName: users[0].name,
        action: 'login',
        resourceType: 'system',
        details: 'Super admin logged in',
        ipAddress: '192.168.1.100'
      },
      {
        userId: users[1]._id,
        userRole: users[1].role,
        userName: users[1].name,
        action: 'user_created',
        resourceType: 'user',
        resourceId: users[2]._id.toString(),
        details: 'Created new team leader account',
        ipAddress: '192.168.1.101'
      },
      {
        userId: users[4]._id, // leader
        userRole: users[4].role,
        userName: users[4].name,
        action: 'team_created',
        resourceType: 'team',
        resourceId: teams[0]._id.toString(),
        details: 'Created team: Tech Innovators',
        ipAddress: '192.168.1.102'
      },
      {
        userId: users[4]._id, // leader  
        userRole: users[4].role,
        userName: users[4].name,
        action: 'task_submitted',
        resourceType: 'task',
        resourceId: submissions[0]._id.toString(),
        details: 'Submitted solution for Technical Challenge 1',
        ipAddress: '192.168.1.103'
      }
    ])
    console.log(`✅ Created ${auditLogs.length} audit logs`)
    
    // Create settings collection
    console.log('⚙️ Creating settings...')
    await mongoose.connection.db.collection('settings').insertOne({
      type: 'leaderboard',
      visible: true,
      updatedAt: new Date(),
      updatedBy: users[0]._id
    })
    
    // Print summary
    console.log('\n🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!')
    console.log('=' * 50)
    console.log(`📊 Summary:`)
    console.log(`   - Users: ${users.length} (2 admins, 2 evaluators, 2 leaders, 4 members)`)
    console.log(`   - Teams: ${teams.length}`)
    console.log(`   - Tasks: ${tasks.length}`)
    console.log(`   - Submissions: ${submissions.length} (4 evaluated, 2 pending)`)
    console.log(`   - Audit Logs: ${auditLogs.length}`)
    console.log(`   - Settings: 1`)
    
    console.log('\n🔐 Login Credentials:')
    console.log('Super Admin:')
    console.log('  Email: superadmin@tec2025.com')
    console.log('  Password: SuperAdmin123!')
    console.log('\nAdmin:')
    console.log('  Email: admin@tec2025.com')
    console.log('  Password: SuperAdmin123!')
    console.log('\nEvaluators:')
    console.log('  Email: evaluator1@tec2025.com, evaluator2@tec2025.com')
    console.log('  Password: password123')
    console.log('\nTeam Leaders/Members:')
    console.log('  Phone: +1234567890 (and others)')
    console.log('  Password: password123')
    
    console.log('\n🚀 Ready to use:')
    console.log('  Admin Dashboard: http://localhost:3000/admin')
    console.log('  Login Page: http://localhost:3000/login')
    
  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('✅ Disconnected from MongoDB')
  }
}

// Run the seeding
seedDatabase()
