'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { 
  FileText, 
  Eye, 
  Edit, 
  Save, 
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Search
} from 'lucide-react'

export default function EvaluatorDashboard() {
  const [submissions, setSubmissions] = useState([])
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const [evaluationData, setEvaluationData] = useState({
    points: '',
    remarks: '',
    status: 'draft'
  })
  const [filters, setFilters] = useState({
    phase: 'all',
    team: '',
    task: 'all',
    status: 'all'
  })
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({})
  
  useEffect(() => {
    fetchSubmissions()
    fetchStats()
  }, [filters])
  
  const fetchSubmissions = async () => {
    try {
      // Mock data - replace with actual API call
      const mockSubmissions = [
        {
          id: 1,
          teamName: 'TechnoVators',
          teamId: 'team1',
          taskName: 'Business Plan',
          taskId: 'task1',
          phase: 'Phase 1',
          submittedAt: '2024-01-15T10:30:00Z',
          fileName: 'business_plan.pdf',
          fileUrl: '/api/files/business_plan.pdf',
          status: 'pending',
          evaluation: null
        },
        {
          id: 2,
          teamName: 'InnovatorsX',
          teamId: 'team2',
          taskName: 'Pitch Deck',
          taskId: 'task2',
          phase: 'Phase 2',
          submittedAt: '2024-01-14T14:20:00Z',
          fileName: 'pitch_deck.pdf',
          fileUrl: '/api/files/pitch_deck.pdf',
          status: 'evaluated',
          evaluation: {
            points: 85,
            remarks: 'Good presentation structure, needs more market analysis',
            status: 'draft',
            evaluatedAt: '2024-01-16T09:15:00Z'
          }
        },
        {
          id: 3,
          teamName: 'StartupForce',
          teamId: 'team3',
          taskName: 'Market Analysis',
          taskId: 'task3',
          phase: 'Phase 1',
          submittedAt: '2024-01-13T16:45:00Z',
          fileName: 'market_analysis.pdf',
          fileUrl: '/api/files/market_analysis.pdf',
          status: 'pending',
          evaluation: null
        }
      ]
      
      setSubmissions(mockSubmissions)
    } catch (error) {
      console.error('Error fetching submissions:', error)
    } finally {
      setIsLoading(false)
    }
  }
  
  const fetchStats = async () => {
    try {
      setStats({
        totalAssigned: 25,
        evaluated: 18,
        pending: 7,
        drafts: 5
      })
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }
  
  const handleSubmissionSelect = (submission) => {
    setSelectedSubmission(submission)
    if (submission.evaluation) {
      setEvaluationData({
        points: submission.evaluation.points.toString(),
        remarks: submission.evaluation.remarks,
        status: submission.evaluation.status
      })
    } else {
      setEvaluationData({
        points: '',
        remarks: '',
        status: 'draft'
      })
    }
  }
  
  const handleEvaluationSave = async (saveAsDraft = true) => {
    try {
      const response = await fetch(`/api/evaluations/${selectedSubmission.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...evaluationData,
          status: saveAsDraft ? 'draft' : 'ready_for_approval',
          submissionId: selectedSubmission.id
        })
      })
      
      if (response.ok) {
        // Update local state
        setSubmissions(prev => prev.map(sub => 
          sub.id === selectedSubmission.id 
            ? { 
                ...sub, 
                status: 'evaluated',
                evaluation: {
                  ...evaluationData,
                  points: parseInt(evaluationData.points),
                  status: saveAsDraft ? 'draft' : 'ready_for_approval',
                  evaluatedAt: new Date().toISOString()
                }
              }
            : sub
        ))
        
        // Show success message
        alert(saveAsDraft ? 'Evaluation saved as draft' : 'Evaluation submitted for approval')
      }
    } catch (error) {
      console.error('Error saving evaluation:', error)
    }
  }
  
  const getStatusIcon = (submission) => {
    if (submission.evaluation) {
      return submission.evaluation.status === 'draft' 
        ? <Edit className="h-5 w-5 text-yellow-400" />
        : <CheckCircle className="h-5 w-5 text-green-400" />
    }
    return <Clock className="h-5 w-5 text-gray-400" />
  }
  
  const getStatusBadge = (submission) => {
    if (submission.evaluation) {
      const variant = submission.evaluation.status === 'draft' ? 'bg-yellow-500' : 'bg-green-500'
      return (
        <Badge className={`${variant} text-white`}>
          {submission.evaluation.status === 'draft' ? 'Draft' : 'Ready for Approval'}
        </Badge>
      )
    }
    return <Badge className="bg-gray-500 text-white">Pending</Badge>
  }
  
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 bg-grid-pattern flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-400"></div>
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gray-950 bg-grid-pattern">
      {/* Header */}
      <header className="f1-card border-b border-gray-700 sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Evaluator Dashboard</h1>
              <p className="text-sm text-gray-400">Review and evaluate submissions</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge className="bg-red-400 text-black">
                {stats.pending} Pending Reviews
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Total Assigned</p>
                  <p className="text-2xl font-bold text-white">{stats.totalAssigned}</p>
                </div>
                <FileText className="h-8 w-8 text-red-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Evaluated</p>
                  <p className="text-2xl font-bold text-white">{stats.evaluated}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Pending</p>
                  <p className="text-2xl font-bold text-white">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="f1-card border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Drafts</p>
                  <p className="text-2xl font-bold text-white">{stats.drafts}</p>
                </div>
                <Edit className="h-8 w-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Submissions List */}
          <div>
            <Card className="f1-card border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">Submissions to Review</CardTitle>
                <CardDescription className="text-gray-400">
                  Filter and select submissions for evaluation
                </CardDescription>
                
                {/* Filters */}
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <select
                    value={filters.phase}
                    onChange={(e) => setFilters({...filters, phase: e.target.value})}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                  >
                    <option value="all">All Phases</option>
                    <option value="Phase 1">Phase 1</option>
                    <option value="Phase 2">Phase 2</option>
                    <option value="Phase 3">Phase 3</option>
                  </select>
                  
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters({...filters, status: e.target.value})}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 rounded-md text-white"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="evaluated">Evaluated</option>
                  </select>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {submissions.map((submission) => (
                    <motion.div
                      key={submission.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                        selectedSubmission?.id === submission.id
                          ? 'bg-red-900/20 border-red-400/30'
                          : 'bg-gray-800/50 border-gray-600 hover:bg-gray-800'
                      }`}
                      onClick={() => handleSubmissionSelect(submission)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(submission)}
                          <h3 className="font-semibold text-white">{submission.taskName}</h3>
                        </div>
                        {getStatusBadge(submission)}
                      </div>
                      
                      <div className="space-y-1">
                        <p className="text-sm text-gray-400">
                          {submission.teamName} • {submission.phase}
                        </p>
                        <p className="text-xs text-gray-500">
                          Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                        </p>
                        {submission.evaluation && (
                          <p className="text-xs text-blue-400">
                            Points: {submission.evaluation.points}/100
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Evaluation Panel */}
          <div>
            {selectedSubmission ? (
              <Card className="f1-card border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white">Evaluate Submission</CardTitle>
                  <CardDescription className="text-gray-400">
                    {selectedSubmission.teamName} - {selectedSubmission.taskName}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* File Viewer */}
                  <div>
                    <Label className="text-white">Submission File</Label>
                    <div className="mt-2 p-4 bg-gray-800 border border-gray-600 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">{selectedSubmission.fileName}</span>
                        <Button size="sm" className="f1-accent">
                          <Eye className="h-4 w-4 mr-2" />
                          View PDF
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* PDF Viewer Placeholder */}
                  <div className="h-64 bg-gray-800 border border-gray-600 rounded-lg flex items-center justify-center">
                    <p className="text-gray-400">PDF Viewer (iframe integration needed)</p>
                  </div>
                  
                  {/* Evaluation Form */}
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="points" className="text-white">Points (0-100)</Label>
                      <Input
                        id="points"
                        type="number"
                        min="0"
                        max="100"
                        value={evaluationData.points}
                        onChange={(e) => setEvaluationData({...evaluationData, points: e.target.value})}
                        className="mt-1 bg-gray-800 border-gray-600"
                        placeholder="Enter points (0-100)"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="remarks" className="text-white">Remarks</Label>
                      <Textarea
                        id="remarks"
                        value={evaluationData.remarks}
                        onChange={(e) => setEvaluationData({...evaluationData, remarks: e.target.value})}
                        className="mt-1 bg-gray-800 border-gray-600 min-h-[120px]"
                        placeholder="Enter detailed feedback and remarks..."
                      />
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleEvaluationSave(true)}
                        variant="outline"
                        className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save as Draft
                      </Button>
                      
                      <Button
                        onClick={() => handleEvaluationSave(false)}
                        className="flex-1 f1-accent"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submit for Approval
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="f1-card border-gray-700">
                <CardContent className="p-8 text-center">
                  <FileText className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white mb-2">Select a Submission</h3>
                  <p className="text-gray-400">
                    Choose a submission from the list to start evaluation
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
