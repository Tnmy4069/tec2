import mongoose from 'mongoose'

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  phase: {
    type: Number,
    required: true,
    min: 1,
    max: 3
  },
  maxScore: {
    type: Number,
    required: true,
    default: 100
  },
  deadline: {
    type: Date,
    required: true
  },
  instructions: {
    type: String,
    default: ''
  },
  requirements: [{
    type: String
  }],
  submissionFormat: {
    type: String,
    enum: ['document', 'presentation', 'video', 'code', 'mixed'],
    default: 'document'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
})

const SubmissionSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
    required: true
  },
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team',
    required: true
  },
  submittedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  files: [{
    filename: String,
    originalName: String,
    mimetype: String,
    size: Number,
    path: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  textContent: {
    type: String,
    default: ''
  },
  links: [{
    title: String,
    url: String,
    description: String
  }],
  status: {
    type: String,
    enum: ['submitted', 'under_review', 'evaluated', 'needs_revision'],
    default: 'submitted'
  },
  evaluation: {
    score: {
      type: Number,
      min: 0,
      max: 100
    },
    feedback: String,
    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    evaluatedAt: Date,
    criteria: [{
      name: String,
      score: Number,
      maxScore: Number,
      comments: String
    }]
  },
  revisions: [{
    submittedAt: Date,
    changes: String,
    files: [{
      filename: String,
      originalName: String,
      mimetype: String,
      size: Number,
      path: String
    }]
  }],
  isLate: {
    type: Boolean,
    default: false
  },
  submittedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Indexes
TaskSchema.index({ phase: 1, isActive: 1 })
TaskSchema.index({ deadline: 1 })

SubmissionSchema.index({ taskId: 1, teamId: 1 })
SubmissionSchema.index({ status: 1 })
SubmissionSchema.index({ submittedAt: 1 })

// Virtual for checking if task is overdue
TaskSchema.virtual('isOverdue').get(function() {
  return new Date() > this.deadline
})

// Virtual for checking if submission is late
SubmissionSchema.virtual('isSubmissionLate').get(function() {
  return this.submittedAt > this.taskId.deadline
})

// Static method to get submissions by status
SubmissionSchema.statics.getByStatus = function(status) {
  return this.find({ status })
    .populate('taskId', 'title phase')
    .populate('teamId', 'teamName')
    .populate('submittedBy', 'name')
    .sort({ submittedAt: -1 })
}

// Static method to get pending evaluations
SubmissionSchema.statics.getPendingEvaluations = function() {
  return this.find({ 
    status: { $in: ['submitted', 'under_review'] }
  })
    .populate('taskId', 'title phase')
    .populate('teamId', 'teamName')
    .populate('submittedBy', 'name')
    .sort({ submittedAt: 1 })
}

// Instance method to evaluate submission
SubmissionSchema.methods.evaluate = function(evaluatorId, score, feedback, criteria = []) {
  this.evaluation = {
    score,
    feedback,
    evaluatedBy: evaluatorId,
    evaluatedAt: new Date(),
    criteria
  }
  this.status = 'evaluated'
  return this.save()
}

export const Task = mongoose.models.Task || mongoose.model('Task', TaskSchema)
export const Submission = mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema)
