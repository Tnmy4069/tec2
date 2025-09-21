const mongoose = require('mongoose');

async function clearDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/tec2025?retryWrites=true&w=majority&appName=Cluster0');
    console.log('Connected to MongoDB');

    // Clear existing data
    const collections = ['teams', 'tasks', 'submissions'];
    
    for (const collectionName of collections) {
      try {
        await mongoose.connection.db.collection(collectionName).deleteMany({});
        console.log(`Cleared ${collectionName} collection`);
      } catch (error) {
        console.log(`Collection ${collectionName} doesn't exist or is already empty`);
      }
    }
    
    console.log('Database cleared successfully!');
    await mongoose.disconnect();
    
  } catch (error) {
    console.error('Error clearing database:', error);
    process.exit(1);
  }
}

clearDatabase();
