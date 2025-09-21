import mongoose from 'mongoose'

const TeamSchema = new mongoose.Schema({
  teamName: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  teamCode: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    minlength: 6,
    maxlength: 8
  },
  institute: {
    type: String,
    required: true,
    trim: true
  },
  leaderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    role: {
      type: String,
      enum: ['leader', 'member'],
      default: 'member'
    }
  }],
  maxMembers: {
    type: Number,
    default: 5
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'disqualified'],
    default: 'active'
  },
  currentPhase: {
    type: Number,
    default: 1,
    min: 1,
    max: 3
  },
  submissions: [{
    phase: Number,
    taskId: mongoose.Schema.Types.ObjectId,
    submittedAt: Date,
    status: {
      type: String,
      enum: ['submitted', 'evaluated', 'pending_evaluation'],
      default: 'submitted'
    }
  }],
  totalScore: {
    type: Number,
    default: 0
  },
  phaseScores: {
    phase1: { type: Number, default: 0 },
    phase2: { type: Number, default: 0 },
    phase3: { type: Number, default: 0 }
  },
  achievements: [{
    title: String,
    description: String,
    awardedAt: Date
  }]
}, {
  timestamps: true
})

// Indexes for better performance
TeamSchema.index({ teamCode: 1 })
TeamSchema.index({ leaderId: 1 })
TeamSchema.index({ status: 1 })
TeamSchema.index({ currentPhase: 1 })

// Virtual for member count
TeamSchema.virtual('memberCount').get(function() {
  return this.members.length
})

// Static method to find team by code
TeamSchema.statics.findByCode = function(code) {
  return this.findOne({ teamCode: code.toUpperCase() })
}

// Instance method to add member
TeamSchema.methods.addMember = function(userId, role = 'member') {
  if (this.members.length >= this.maxMembers) {
    throw new Error('Team is full')
  }
  
  const memberExists = this.members.some(member => 
    member.userId.toString() === userId.toString()
  )
  
  if (memberExists) {
    throw new Error('User is already a member of this team')
  }
  
  this.members.push({
    userId,
    role,
    joinedAt: new Date()
  })
  
  return this.save()
}

// Instance method to remove member
TeamSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(member => 
    member.userId.toString() !== userId.toString()
  )
  return this.save()
}

// Instance method to get submission count by phase
TeamSchema.methods.getSubmissionCount = function(phase) {
  return this.submissions.filter(sub => sub.phase === phase).length
}

export default mongoose.models.Team || mongoose.model('Team', TeamSchema)
