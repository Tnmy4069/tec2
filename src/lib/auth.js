import { SignJWT, jwtVerify } from 'jose'
import User from '@/lib/models/User'
import AuditLog from '@/lib/models/AuditLog'

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production'
const secret = new TextEncoder().encode(JWT_SECRET)

// Generate JWT token using jose
export async function generateToken(user) {
  return await new SignJWT({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
    teamId: user.teamId?.toString()
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
}

// Verify JWT token using jose
export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch (error) {
    return null
  }
}

// Get user from token
export async function getUserFromToken(token) {
  try {
    const decoded = await verifyToken(token)
    if (!decoded) return null
    
    const user = await User.findById(decoded.userId).populate('teamId')
    if (!user || !user.isActive) return null
    
    return user
  } catch (error) {
    return null
  }
}

// Role hierarchy for permission checking
export const ROLE_HIERARCHY = {
  'super_admin': 5,
  'admin': 4,
  'evaluator': 3,
  'leader': 2,
  'member': 1
}

// Check if user has minimum role
export function hasMinimumRole(userRole, requiredRole) {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

// Check specific permissions
export function checkPermission(userRole, resource, action = 'read') {
  const permissions = {
    'super_admin': {
      'users': ['create', 'read', 'update', 'delete'],
      'audit_logs': ['read'],
      'system_settings': ['create', 'read', 'update', 'delete'],
      'all': ['create', 'read', 'update', 'delete'] // Super admin can do everything
    },
    'admin': {
      'teams': ['create', 'read', 'update', 'delete'],
      'tasks': ['create', 'read', 'update', 'delete'],
      'phases': ['create', 'read', 'update', 'delete'],
      'announcements': ['create', 'read', 'update', 'delete'],
      'evaluations': ['read', 'update', 'publish'],
      'submissions': ['read'],
      'leaderboard': ['read', 'update'],
      'support': ['read', 'update'],
      'evaluator_assignments': ['create', 'read', 'update', 'delete']
    },
    'evaluator': {
      'submissions': ['read'],
      'evaluations': ['create', 'read', 'update'],
      'tasks': ['read'],
      'teams': ['read']
    },
    'leader': {
      'team': ['read', 'update'],
      'team_members': ['create', 'read', 'update', 'delete'],
      'submissions': ['create', 'read', 'update'],
      'tasks': ['read'],
      'profile': ['read', 'update'],
      'announcements': ['read'],
      'leaderboard': ['read']
    },
    'member': {
      'team': ['read'],
      'submissions': ['create', 'read'],
      'tasks': ['read'],
      'profile': ['read', 'update'],
      'announcements': ['read'],
      'leaderboard': ['read']
    }
  }
  
  // Super admin has access to everything
  if (userRole === 'super_admin') return true
  
  const userPermissions = permissions[userRole]
  if (!userPermissions || !userPermissions[resource]) {
    return false
  }
  
  return userPermissions[resource].includes(action)
}

// Audit logging helper
export async function logAuditAction({
  userId,
  userRole,
  userName,
  action,
  resourceType,
  resourceId,
  details = {},
  ipAddress,
  userAgent,
  previousValues,
  newValues
}) {
  try {
    await AuditLog.logAction({
      userId,
      userRole,
      userName,
      action,
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      previousValues,
      newValues
    })
  } catch (error) {
    console.error('Audit logging failed:', error)
  }
}

// Log audit event function
export async function logAuditEvent(userId, action, details = {}) {
  try {
    const auditLog = new AuditLog({
      userId,
      userRole: details.role || 'unknown',
      userName: details.userName || 'Unknown User',
      action,
      resourceType: details.resourceType || 'system',
      resourceId: details.resourceId,
      details,
      ipAddress: details.ipAddress || 'unknown',
      userAgent: details.userAgent || 'unknown'
    });
    
    await auditLog.save();
    return auditLog;
  } catch (error) {
    console.error('Error logging audit event:', error);
    // Don't throw error to avoid breaking main functionality
  }
}

// Password validation
export function validatePassword(password) {
  const minLength = 6
  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)
  const hasNumbers = /\d/.test(password)
  
  const errors = []
  
  if (password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long`)
  }
  
  if (!hasUpperCase) {
    errors.push('Password must contain at least one uppercase letter')
  }
  
  if (!hasLowerCase) {
    errors.push('Password must contain at least one lowercase letter')
  }
  
  if (!hasNumbers) {
    errors.push('Password must contain at least one number')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}
