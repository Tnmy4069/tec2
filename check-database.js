const mongoose = require('mongoose');

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/tec2025?retryWrites=true&w=majority&appName=Cluster0');
    console.log('Connected to MongoDB');

    // Check collections
    const teamsCount = await mongoose.connection.db.collection('teams').countDocuments();
    const tasksCount = await mongoose.connection.db.collection('tasks').countDocuments();
    const submissionsCount = await mongoose.connection.db.collection('submissions').countDocuments();
    const usersCount = await mongoose.connection.db.collection('users').countDocuments();
    
    console.log(`Database status:`);
    console.log(`- Users: ${usersCount}`);
    console.log(`- Teams: ${teamsCount}`);
    console.log(`- Tasks: ${tasksCount}`);
    console.log(`- Submissions: ${submissionsCount}`);
    
    if (teamsCount > 0) {
      const sampleTeam = await mongoose.connection.db.collection('teams').findOne();
      console.log('\nSample team:', JSON.stringify(sampleTeam, null, 2));
    }
    
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('Error checking database:', error);
    process.exit(1);
  }
}

checkDatabase();
