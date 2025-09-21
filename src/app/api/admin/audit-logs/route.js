import { NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/mongodb'
import AuditLog from '@/lib/models/AuditLog'

// Get audit logs (accessible for admin dashboard)
export async function GET(request) {
  try {
    await connectToDatabase()
    
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page')) || 1
    const limit = parseInt(searchParams.get('limit')) || 50
    const action = searchParams.get('action')
    const resourceType = searchParams.get('resourceType')
    const userId = searchParams.get('userId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    
    // Build query
    const query = {}
    
    if (action && action !== 'all') {
      query.action = action
    }
    
    if (resourceType && resourceType !== 'all') {
      query.resourceType = resourceType
    }
    
    if (userId) {
      query.userId = userId
    }
    
    if (startDate || endDate) {
      query.createdAt = {}
      if (startDate) {
        query.createdAt.$gte = new Date(startDate)
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate)
      }
    }
    
    const skip = (page - 1) * limit
    
    const auditLogs = await AuditLog
      .find(query)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
    
    const total = await AuditLog.countDocuments(query)
    
    console.log('Found audit logs:', auditLogs.length)
    
    // Transform audit logs data
    const transformedLogs = auditLogs.map(log => ({
      id: log._id,
      userId: log.userId,
      userEmail: log.userEmail,
      action: log.action,
      resourceType: log.resourceType,
      resourceId: log.resourceId,
      details: log.details,
      ipAddress: log.ipAddress,
      userAgent: log.userAgent,
      timestamp: log.timestamp
    }))
    
    return NextResponse.json({
      auditLogs: transformedLogs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching audit logs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch audit logs', details: error.message },
      { status: 500 }
    )
  }
}
