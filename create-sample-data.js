const mongoose = require('mongoose');

// Define schemas directly in this file to avoid import issues
const userSchema = new mongoose.Schema({
  email: { type: String },
  phone: { type: String },
  password: { type: String, required: true },
  role: { type: String, enum: ['super_admin', 'admin', 'leader', 'member'], required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  totalScore: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['technical', 'presentation', 'innovation', 'other'], required: true },
  maxScore: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const submissionSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  files: [{ type: String }],
  score: { type: Number, default: null },
  feedback: { type: String },
  evaluatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  evaluatedAt: { type: Date },
  submittedAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'evaluated', 'late'], default: 'pending' }
});

const User = mongoose.model('User', userSchema);
const Team = mongoose.model('Team', teamSchema);
const Task = mongoose.model('Task', taskSchema);
const Submission = mongoose.model('Submission', submissionSchema);

async function createSampleData() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/tec2025?retryWrites=true&w=majority&appName=Cluster0');
    console.log('Connected to MongoDB');

    // Find existing users
    const leader1 = await User.findOne({ role: 'leader' });
    const leader2 = await User.findOne({ role: 'member' }); // Use member as second leader
    
    if (!leader1 || !leader2) {
      console.log('Not enough users found. Creating sample users...');
      
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash('password123', 10);
      
      const newLeader1 = new User({
        phone: '+1234567890',
        password: hashedPassword,
        role: 'leader',
        firstName: 'Team',
        lastName: 'Leader1'
      });
      
      const newLeader2 = new User({
        phone: '+0987654321',
        password: hashedPassword,
        role: 'leader',
        firstName: 'Team',
        lastName: 'Leader2'
      });
      
      await newLeader1.save();
      await newLeader2.save();
      
      console.log('Created sample users');
    }

    // Get leaders
    const leaders = await User.find({ role: { $in: ['leader', 'member'] } }).limit(2);
    
    // Create sample tasks
    const task1 = new Task({
      title: 'Technical Challenge 1',
      description: 'Build a web application using modern frameworks',
      category: 'technical',
      maxScore: 100,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
    });
    
    const task2 = new Task({
      title: 'Innovation Pitch',
      description: 'Present an innovative solution to a real-world problem',
      category: 'innovation',
      maxScore: 100,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days from now
    });
    
    await task1.save();
    await task2.save();
    console.log('Created sample tasks');

    // Create sample teams
    const team1 = new Team({
      name: 'Innovators',
      leader: leaders[0]._id,
      members: [leaders[0]._id],
      totalScore: 85
    });
    
    const team2 = new Team({
      name: 'Tech Warriors',
      leader: leaders[1] ? leaders[1]._id : leaders[0]._id,
      members: leaders[1] ? [leaders[1]._id] : [leaders[0]._id],
      totalScore: 92
    });
    
    await team1.save();
    await team2.save();
    console.log('Created sample teams');

    // Create sample submissions
    const submission1 = new Submission({
      task: task1._id,
      team: team1._id,
      submittedBy: leaders[0]._id,
      content: 'Our web application features a responsive design and modern UI components.',
      score: 85,
      feedback: 'Good work on the technical implementation!',
      status: 'evaluated',
      evaluatedAt: new Date()
    });
    
    const submission2 = new Submission({
      task: task2._id,
      team: team2._id,
      submittedBy: leaders[1] ? leaders[1]._id : leaders[0]._id,
      content: 'Our innovation focuses on sustainable technology solutions.',
      score: 92,
      feedback: 'Excellent innovation and presentation!',
      status: 'evaluated',
      evaluatedAt: new Date()
    });
    
    const submission3 = new Submission({
      task: task1._id,
      team: team2._id,
      submittedBy: leaders[1] ? leaders[1]._id : leaders[0]._id,
      content: 'Pending submission for technical challenge.',
      status: 'pending'
    });
    
    await submission1.save();
    await submission2.save();
    await submission3.save();
    console.log('Created sample submissions');

    console.log('\nSample data created successfully!');
    console.log(`- Created ${await Task.countDocuments()} tasks`);
    console.log(`- Created ${await Team.countDocuments()} teams`);
    console.log(`- Created ${await Submission.countDocuments()} submissions`);
    
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    
  } catch (error) {
    console.error('Error creating sample data:', error);
    process.exit(1);
  }
}

createSampleData();
