import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const UserSchema = new mongoose.Schema({
  // Basic Info
  firstName: {
    type: String,
    required: true,
    trim: true
  },
  lastName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    unique: true,
    sparse: true, // Allow multiple null values
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    sparse: true, // Allow multiple null values
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  
  // Role-based fields
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'evaluator', 'leader', 'member'],
    required: true
  },
  
  // Academic Info (for leader/member)
  year: String,
  branch: String,
  
  // Evaluator Info (for evaluator role)
  specialization: String,
  department: String,
  
  // Team reference (for leader/member)
  teamId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Team'
  },
  
  // Status and permissions
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  
  // Audit fields
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
}, {
  timestamps: true
})

// Virtual field for full name
UserSchema.virtual('name').get(function() {
  return `${this.firstName} ${this.lastName}`
})

// Ensure virtual fields are serialized
UserSchema.set('toJSON', { virtuals: true })
UserSchema.set('toObject', { virtuals: true })

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  
  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password)
}

// Static method to find by phone
UserSchema.statics.findByPhone = function(phone) {
  return this.findOne({ phone });
}

// Check if user has permission
UserSchema.methods.hasPermission = function(requiredRole) {
  const roleHierarchy = {
    'super_admin': 5,
    'admin': 4,
    'evaluator': 3,
    'leader': 2,
    'member': 1
  }
  
  return roleHierarchy[this.role] >= roleHierarchy[requiredRole]
}

// Check if user can access resource
UserSchema.methods.canAccess = function(resource, action = 'read') {
  const permissions = {
    'super_admin': {
      'users': ['create', 'read', 'update', 'delete'],
      'audit_logs': ['read'],
      'system_settings': ['create', 'read', 'update', 'delete']
    },
    'admin': {
      'teams': ['create', 'read', 'update', 'delete'],
      'tasks': ['create', 'read', 'update', 'delete'],
      'phases': ['create', 'read', 'update', 'delete'],
      'announcements': ['create', 'read', 'update', 'delete'],
      'evaluations': ['read', 'update', 'publish'],
      'leaderboard': ['read', 'update'],
      'support': ['read', 'update'],
      'evaluator_assignments': ['create', 'read', 'update', 'delete']
    },
    'evaluator': {
      'submissions': ['read', 'evaluate'],
      'evaluations': ['create', 'read', 'update'],
      'tasks': ['read']
    },
    'leader': {
      'team': ['read', 'update'],
      'team_members': ['create', 'read', 'update', 'delete'],
      'submissions': ['create', 'read', 'update'],
      'tasks': ['read'],
      'profile': ['read', 'update']
    },
    'member': {
      'team': ['read'],
      'submissions': ['create', 'read'],
      'tasks': ['read'],
      'profile': ['read', 'update']
    }
  }
  
  const userPermissions = permissions[this.role]
  if (!userPermissions || !userPermissions[resource]) {
    return false
  }
  
  return userPermissions[resource].includes(action)
}

// Export with proper error handling for edge runtime
let User;
try {
  User = mongoose.models?.User;
  if (!User) {
    User = mongoose.model('User', UserSchema);
  }
} catch (error) {
  User = mongoose.model('User', UserSchema);
}

export default User;
