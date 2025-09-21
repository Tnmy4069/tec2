import mongoose from 'mongoose'

const AuditLogSchema = new mongoose.Schema({
  // Who performed the action
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userRole: {
    type: String,
    enum: ['super_admin', 'admin', 'evaluator', 'leader', 'member'],
    required: true
  },
  userName: {
    type: String,
    required: true
  },
  
  // What action was performed
  action: {
    type: String,
    required: true,
    enum: [
      // Team actions
      'team_created', 'team_updated', 'team_deleted', 'member_joined', 'member_removed',
      
      // Task actions
      'task_created', 'task_updated', 'task_deleted', 'task_submitted', 'task_evaluated',
      
      // Phase actions
      'phase_created', 'phase_updated', 'phase_deleted',
      
      // Evaluation actions
      'evaluation_created', 'evaluation_updated', 'evaluation_published', 'results_published',
      
      // Admin actions
      'user_created', 'user_updated', 'user_deleted', 'user_disabled', 'password_reset',
      'leaderboard_toggled', 'announcement_created', 'announcement_updated', 'announcement_deleted',
      
      // System actions
      'login', 'logout', 'permission_changed'
    ]
  },
  
  // What resource was affected
  resourceType: {
    type: String,
    required: true,
    enum: ['user', 'team', 'task', 'phase', 'evaluation', 'announcement', 'leaderboard', 'system']
  },
  resourceId: {
    type: String // Can be ObjectId or other identifier
  },
  
  // Details about the change
  details: {
    type: mongoose.Schema.Types.Mixed, // Can store any data structure
    default: {}
  },
  
  // Additional context
  ipAddress: String,
  userAgent: String,
  
  // Before and after values for updates
  previousValues: mongoose.Schema.Types.Mixed,
  newValues: mongoose.Schema.Types.Mixed,
  
}, {
  timestamps: true
})

// Indexes for performance
AuditLogSchema.index({ userId: 1, createdAt: -1 })
AuditLogSchema.index({ action: 1, createdAt: -1 })
AuditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 })
AuditLogSchema.index({ createdAt: -1 }) // For general queries

// Static method to log actions
AuditLogSchema.statics.logAction = async function(data) {
  try {
    await this.create(data)
  } catch (error) {
    console.error('Error logging audit action:', error)
    // Don't throw error to avoid breaking main functionality
  }
}

// Export with proper error handling for edge runtime
let AuditLog;
try {
  AuditLog = mongoose.models?.AuditLog;
  if (!AuditLog) {
    AuditLog = mongoose.model('AuditLog', AuditLogSchema);
  }
} catch (error) {
  AuditLog = mongoose.model('AuditLog', AuditLogSchema);
}

export default AuditLog;
