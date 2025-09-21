// Quick seeder for admin dashboard testing
import dbConnect from '../src/lib/db.js'
import Team from '../src/lib/models/Team.js'
import User from '../src/lib/models/User.js'
import { Task, Submission } from '../src/lib/models/Task.js'

async function seedTestData() {
  try {
    await dbConnect()
    console.log('Connected to database')

    // Create a test team
    const testLeader = await User.findOne({ role: 'leader' })
    
    if (testLeader) {
      console.log('Found leader:', testLeader.name)
      
      // Check if team already exists
      const existingTeam = await Team.findOne({ teamCode: 'TEC001' })
      
      if (!existingTeam) {
        const testTeam = new Team({
          teamName: 'TechInnovators',
          teamCode: 'TEC001',
          institute: 'Sample Institute',
          leaderId: testLeader._id,
          members: [{
            userId: testLeader._id,
            role: 'leader',
            joinedAt: new Date()
          }],
          status: 'active',
          currentPhase: 1,
          totalScore: 0,
          phaseScores: {
            phase1: 0,
            phase2: 0,
            phase3: 0
          }
        })
        
        await testTeam.save()
        console.log('Created test team:', testTeam.teamName)
      } else {
        console.log('Test team already exists')
      }
    } else {
      console.log('No leader found to create test team')
    }

    console.log('Seeding completed successfully')
  } catch (error) {
    console.error('Seeding error:', error)
  }
}

seedTestData()
