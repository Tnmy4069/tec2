const mongoose = require('mongoose');

async function fixDatabaseIndexes() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/tec2025?retryWrites=true&w=majority&appName=Cluster0');
    console.log('Connected to MongoDB');

    // Drop existing indexes that might conflict
    try {
      await mongoose.connection.db.collection('teams').dropIndexes();
      console.log('Dropped teams indexes');
    } catch (error) {
      console.log('No teams indexes to drop');
    }
    
    try {
      await mongoose.connection.db.collection('tasks').dropIndexes();
      console.log('Dropped tasks indexes');
    } catch (error) {
      console.log('No tasks indexes to drop');
    }
    
    try {
      await mongoose.connection.db.collection('submissions').dropIndexes();
      console.log('Dropped submissions indexes');
    } catch (error) {
      console.log('No submissions indexes to drop');
    }
    
    console.log('Database indexes fixed!');
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('Error fixing database indexes:', error);
    process.exit(1);
  }
}

fixDatabaseIndexes();
