require('dotenv').config({ path: '.env.local' });
const { connectToDatabase } = require('./src/lib/mongodb');
const { ObjectId } = require('mongodb');

async function testTeamsAPI() {
  try {
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    
    console.log('Testing teams API logic...');
    
    // Get teams directly from database
    const teams = await db.collection('teams').find({}).toArray();
    console.log('Found teams:', teams.length);
    
    // Get all user IDs from teams
    const userIds = new Set();
    teams.forEach(team => {
      if (team.leaderId) {
        try {
          userIds.add(typeof team.leaderId === 'string' ? new ObjectId(team.leaderId) : team.leaderId);
        } catch (e) {
          console.warn('Invalid leaderId:', team.leaderId);
        }
      }
      if (team.members) {
        team.members.forEach(member => {
          if (member.userId) {
            try {
              userIds.add(typeof member.userId === 'string' ? new ObjectId(member.userId) : member.userId);
            } catch (e) {
              console.warn('Invalid userId:', member.userId);
            }
          }
        });
      }
    });
    
    console.log('User IDs to fetch:', Array.from(userIds).map(id => id.toString()));
    
    // Fetch user details
    const users = await db.collection('users').find({
      _id: { $in: Array.from(userIds) }
    }).toArray();
    
    console.log('Found users:', users.length);
    
    // Create user map
    const userMap = new Map();
    users.forEach(user => {
      userMap.set(user._id.toString(), {
        id: user._id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
        email: user.email,
        phone: user.phone,
        role: user.role
      });
    });
    
    console.log('User map:', Object.fromEntries(userMap));
    
    // Transform the first team as example
    if (teams.length > 0) {
      const team = teams[0];
      const transformed = {
        id: team._id,
        name: team.name || team.teamName,
        leader: team.leaderId ? userMap.get(team.leaderId.toString()) : null,
        members: team.members ? team.members.map(member => ({
          ...member,
          name: member.userId ? userMap.get(member.userId.toString())?.name : member.name,
          email: member.userId ? userMap.get(member.userId.toString())?.email : member.email,
          phone: member.userId ? userMap.get(member.userId.toString())?.phone : member.phone,
          userId: member.userId
        })) : []
      };
      
      console.log('Transformed team example:', JSON.stringify(transformed, null, 2));
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

testTeamsAPI();
