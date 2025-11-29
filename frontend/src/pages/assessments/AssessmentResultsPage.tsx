import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { 
  ClipboardList, 
  TrendingUp, 
  TrendingDown,
  Minus,
  AlertTriangle, 
  CheckCircle, 
  Info,
  Calendar,
  ArrowRight,
  Brain,
  Heart,
  Zap,
  RefreshCw,
  BarChart3,
  BookOpen,
  Target,
  Lightbulb,
  Layers
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import {
  generateComprehensiveTreatments,
  TreatmentProtocol,
  DynamicTreatmentResult
} from '@/data/standardAssessmentTreatments'

interface AssessmentRecord {
  id: string
  assessment_code: string
  assessment_name: string
  score: number
  severity: string
  completed_at: string
}

interface TrendDataPoint {
  date: string
  score: number
  severity: string
}

interface AssessmentTrend {
  assessment_code: string
  assessment_name: string
  data_points: TrendDataPoint[]
  trend: 'improving' | 'worsening' | 'stable' | 'insufficient_data'
  average_score: number
  latest_score: number
  change_from_first: number
}

interface ComprehensiveAnalysis {
  overallStatus: 'healthy' | 'mild' | 'moderate' | 'severe' | 'crisis'
  primaryConcern: string | null
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  recommendations: string[]
  professionalHelpRecommended: boolean
  summary: string
}

interface ComprehensiveSession {
  id: string
  overall_status: string
  primary_concern: string | null
  risk_level: string
  // Record IDs for matching
  gad7_record_id: string | null
  phq9_record_id: string | null
  pss10_record_id: string | null
  worry_pathway_record_id: string | null
  // Scores
  gad7_score: number | null
  gad7_severity: string | null
  phq9_score: number | null
  phq9_severity: string | null
  pss10_score: number | null
  pss10_severity: string | null
  treatment_summary: string
  treatment_protocols: {
    id: string
    name: string
    description: string
    targetCategories: string[]
    priority: string
  }[]
  recommendations: string[]
  worry_pathway_type: string | null
  worry_cortex_score: number | null
  worry_amygdala_score: number | null
  worry_summary: string
  professional_help_recommended: boolean
  completed_at: string
  duration_seconds: number | null
}

// Severity configuration for each assessment type
const severityConfig: Record<string, { ranges: { min: number; max: number; severity: string; color: string }[]; icon: React.ReactNode }> = {
  'GAD-7': {
    icon: <Zap className="h-5 w-5" />,
    ranges: [
      { min: 0, max: 4, severity: 'Minimal Anxiety', color: 'bg-green-100 text-green-800 border-green-200' },
      { min: 5, max: 9, severity: 'Mild Anxiety', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { min: 10, max: 14, severity: 'Moderate Anxiety', color: 'bg-orange-100 text-orange-800 border-orange-200' },
      { min: 15, max: 21, severity: 'Severe Anxiety', color: 'bg-red-100 text-red-800 border-red-200' },
    ]
  },
  'PHQ-9': {
    icon: <Heart className="h-5 w-5" />,
    ranges: [
      { min: 0, max: 4, severity: 'Minimal Depression', color: 'bg-green-100 text-green-800 border-green-200' },
      { min: 5, max: 9, severity: 'Mild Depression', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { min: 10, max: 14, severity: 'Moderate Depression', color: 'bg-orange-100 text-orange-800 border-orange-200' },
      { min: 15, max: 19, severity: 'Moderately Severe', color: 'bg-red-100 text-red-800 border-red-200' },
      { min: 20, max: 27, severity: 'Severe Depression', color: 'bg-red-200 text-red-900 border-red-300' },
    ]
  },
  'PSS-10': {
    icon: <Brain className="h-5 w-5" />,
    ranges: [
      { min: 0, max: 13, severity: 'Low Stress', color: 'bg-green-100 text-green-800 border-green-200' },
      { min: 14, max: 26, severity: 'Moderate Stress', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { min: 27, max: 40, severity: 'High Stress', color: 'bg-red-100 text-red-800 border-red-200' },
    ]
  },
  'WORRY-PATHWAY': {
    icon: <Brain className="h-5 w-5" />,
    ranges: [
      { min: 0, max: 15, severity: 'Minimal Anxiety', color: 'bg-green-100 text-green-800 border-green-200' },
      { min: 16, max: 30, severity: 'Mild Anxiety', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      { min: 31, max: 45, severity: 'Moderate Anxiety', color: 'bg-orange-100 text-orange-800 border-orange-200' },
      { min: 46, max: 60, severity: 'Severe Anxiety', color: 'bg-red-100 text-red-800 border-red-200' },
    ]
  }
}

function getSeverityInfo(code: string, score: number) {
  const config = severityConfig[code.toUpperCase()] || severityConfig['GAD-7']
  const range = config.ranges.find(r => score >= r.min && score <= r.max)
  return {
    severity: range?.severity || 'Unknown',
    color: range?.color || 'bg-gray-100 text-gray-800',
    icon: config.icon,
    maxScore: config.ranges[config.ranges.length - 1].max
  }
}

function generateComprehensiveAnalysis(records: AssessmentRecord[]): ComprehensiveAnalysis {
  // Get latest record for each assessment type
  // Normalize codes: GAD7 -> GAD-7, PHQ9 -> PHQ-9, PSS10 -> PSS-10
  const normalizeCode = (code: string): string => {
    const upper = code.toUpperCase()
    if (upper === 'GAD7') return 'GAD-7'
    if (upper === 'PHQ9') return 'PHQ-9'
    if (upper === 'PSS10') return 'PSS-10'
    return upper
  }
  
  const latestByType: Record<string, AssessmentRecord> = {}
  records.forEach(r => {
    const code = normalizeCode(r.assessment_code)
    if (!latestByType[code] || new Date(r.completed_at) > new Date(latestByType[code].completed_at)) {
      latestByType[code] = r
    }
  })

  const gad7 = latestByType['GAD-7']
  const phq9 = latestByType['PHQ-9']
  const pss10 = latestByType['PSS-10']

  // Calculate severity levels
  const anxietySeverity = gad7 ? (gad7.score <= 4 ? 0 : gad7.score <= 9 ? 1 : gad7.score <= 14 ? 2 : 3) : -1
  const depressionSeverity = phq9 ? (phq9.score <= 4 ? 0 : phq9.score <= 9 ? 1 : phq9.score <= 14 ? 2 : phq9.score <= 19 ? 3 : 4) : -1
  const stressSeverity = pss10 ? (pss10.score <= 13 ? 0 : pss10.score <= 26 ? 1 : 2) : -1

  const maxSeverity = Math.max(anxietySeverity, depressionSeverity, stressSeverity)
  
  // Determine overall status
  let overallStatus: ComprehensiveAnalysis['overallStatus'] = 'healthy'
  if (maxSeverity >= 3) overallStatus = 'severe'
  else if (maxSeverity === 2) overallStatus = 'moderate'
  else if (maxSeverity === 1) overallStatus = 'mild'

  // Determine primary concern
  let primaryConcern: string | null = null
  if (depressionSeverity >= anxietySeverity && depressionSeverity >= stressSeverity && depressionSeverity > 0) {
    primaryConcern = 'Depression'
  } else if (anxietySeverity >= stressSeverity && anxietySeverity > 0) {
    primaryConcern = 'Anxiety'
  } else if (stressSeverity > 0) {
    primaryConcern = 'Stress'
  }

  // Determine risk level
  let riskLevel: ComprehensiveAnalysis['riskLevel'] = 'low'
  if (maxSeverity >= 3) riskLevel = 'high'
  else if (maxSeverity === 2) riskLevel = 'medium'

  // Check for comorbidity (multiple elevated conditions)
  const elevatedCount = [anxietySeverity, depressionSeverity, stressSeverity].filter(s => s >= 2).length
  if (elevatedCount >= 2) {
    riskLevel = riskLevel === 'high' ? 'critical' : 'high'
  }

  // Generate recommendations
  const recommendations: string[] = []
  
  if (anxietySeverity >= 2) {
    recommendations.push('Practice daily breathing exercises and grounding techniques')
    recommendations.push('Consider Cognitive Behavioral Therapy (CBT) techniques for anxiety')
  } else if (anxietySeverity === 1) {
    recommendations.push('Continue with preventive anxiety management techniques')
  }

  if (depressionSeverity >= 2) {
    recommendations.push('Engage in Behavioral Activation - schedule pleasant activities daily')
    recommendations.push('Practice self-compassion and challenge negative self-talk')
  } else if (depressionSeverity === 1) {
    recommendations.push('Maintain social connections and regular physical activity')
  }

  if (stressSeverity >= 1) {
    recommendations.push('Identify stressors and use the Worry Decision Tree technique')
    recommendations.push('Practice regular relaxation and mindfulness exercises')
  }

  if (recommendations.length === 0) {
    recommendations.push('Continue your current wellness practices')
    recommendations.push('Regular check-ins help maintain mental health')
  }

  // Generate summary
  let summary = ''
  if (overallStatus === 'healthy') {
    summary = 'Your assessment results indicate good mental health. Continue with your current self-care practices and regular monitoring.'
  } else if (overallStatus === 'mild') {
    summary = `Your results show mild symptoms${primaryConcern ? ` primarily related to ${primaryConcern.toLowerCase()}` : ''}. Self-help strategies and lifestyle adjustments can be very effective at this level.`
  } else if (overallStatus === 'moderate') {
    summary = `Your results indicate moderate symptoms${primaryConcern ? ` with ${primaryConcern.toLowerCase()} being the primary concern` : ''}. A combination of self-help techniques and professional support is recommended.`
  } else {
    summary = `Your results suggest significant symptoms that would benefit from professional support. Please consider reaching out to a mental health professional for personalized care.`
  }

  return {
    overallStatus,
    primaryConcern,
    riskLevel,
    recommendations,
    professionalHelpRecommended: maxSeverity >= 2,
    summary
  }
}

// Trend Chart Component - Simple SVG-based chart
function TrendChart({ dataPoints, maxScore, color }: { 
  dataPoints: TrendDataPoint[]
  maxScore: number
  color: string 
}) {
  if (dataPoints.length < 2) {
    return (
      <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">
        Need at least 2 assessments to show trend
      </div>
    )
  }

  const width = 280
  const height = 80
  const padding = { top: 10, right: 10, bottom: 20, left: 30 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  // Calculate points
  const points = dataPoints.map((dp, i) => ({
    x: padding.left + (i / (dataPoints.length - 1)) * chartWidth,
    y: padding.top + chartHeight - (dp.score / maxScore) * chartHeight,
    score: dp.score,
    date: new Date(dp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }))

  // Create path
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  // Create area path for gradient fill
  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding.bottom} L ${padding.left} ${height - padding.bottom} Z`

  return (
    <svg width={width} height={height} className="w-full">
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      </defs>
      
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <line
          key={i}
          x1={padding.left}
          y1={padding.top + chartHeight * (1 - ratio)}
          x2={width - padding.right}
          y2={padding.top + chartHeight * (1 - ratio)}
          stroke="#e5e7eb"
          strokeDasharray="2,2"
        />
      ))}

      {/* Y-axis labels */}
      <text x={padding.left - 5} y={padding.top + 4} fontSize="10" fill="#9ca3af" textAnchor="end">
        {maxScore}
      </text>
      <text x={padding.left - 5} y={height - padding.bottom} fontSize="10" fill="#9ca3af" textAnchor="end">
        0
      </text>

      {/* Area fill */}
      <path d={areaD} fill={`url(#gradient-${color})`} />

      {/* Line */}
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      {/* Points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="white" stroke={color} strokeWidth="2" />
          {/* Show score on hover area */}
          <title>{`${p.date}: ${p.score}`}</title>
        </g>
      ))}

      {/* X-axis labels (first and last) */}
      <text x={padding.left} y={height - 5} fontSize="9" fill="#9ca3af" textAnchor="start">
        {points[0].date}
      </text>
      <text x={width - padding.right} y={height - 5} fontSize="9" fill="#9ca3af" textAnchor="end">
        {points[points.length - 1].date}
      </text>
    </svg>
  )
}

// Trend Indicator Component
function TrendIndicator({ trend, change }: { trend: string; change: number }) {
  const config = {
    improving: { icon: TrendingDown, color: 'text-green-600', bg: 'bg-green-100', label: 'Improving' },
    worsening: { icon: TrendingUp, color: 'text-red-600', bg: 'bg-red-100', label: 'Needs Attention' },
    stable: { icon: Minus, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Stable' },
    insufficient_data: { icon: BarChart3, color: 'text-gray-500', bg: 'bg-gray-100', label: 'More Data Needed' }
  }

  const { icon: Icon, color, bg, label } = config[trend as keyof typeof config] || config.insufficient_data

  return (
    <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-full', bg)}>
      <Icon className={cn('h-4 w-4', color)} />
      <span className={cn('text-sm font-medium', color)}>{label}</span>
      {change !== 0 && trend !== 'insufficient_data' && (
        <span className={cn('text-xs', color)}>
          ({change > 0 ? '+' : ''}{change})
        </span>
      )}
    </div>
  )
}

export default function AssessmentResultsPage() {
  // State for comprehensive session detail dialog
  const [selectedSession, setSelectedSession] = useState<ComprehensiveSession | null>(null)
  const [isLoadingSession, setIsLoadingSession] = useState(false)

  // Fetch assessment history from database
  const { data: history, isLoading, refetch, error } = useQuery({
    queryKey: ['assessmentHistory'],
    queryFn: async () => {
      const response = await api.get('/assessments/history/')
      console.log('Assessment history API response:', response.data)
      return response.data.data as AssessmentRecord[]
    },
  })

  // Fetch trends from database
  const { data: trends } = useQuery({
    queryKey: ['assessmentTrends'],
    queryFn: async () => {
      const response = await api.get('/assessments/trends/?days=90')
      console.log('Assessment trends API response:', response.data)
      return response.data.data as AssessmentTrend[]
    },
  })

  // Fetch comprehensive sessions
  const { data: comprehensiveSessions } = useQuery({
    queryKey: ['comprehensiveSessions'],
    queryFn: async () => {
      const response = await api.get('/assessments/comprehensive-sessions/')
      return response.data.data as ComprehensiveSession[]
    },
  })

  // Load comprehensive session details
  const loadSessionDetails = async (sessionId: string) => {
    setIsLoadingSession(true)
    try {
      const response = await api.get(`/assessments/comprehensive-sessions/${sessionId}/`)
      setSelectedSession(response.data.data)
    } catch (error) {
      console.error('Failed to load session details:', error)
    } finally {
      setIsLoadingSession(false)
    }
  }

  // Debug logging
  console.log('Assessment history data:', history, 'Trends:', trends, 'Error:', error)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const records = history || []
  
  // Get latest record for each assessment type
  // Normalize codes: GAD7 -> GAD-7, PHQ9 -> PHQ-9, PSS10 -> PSS-10
  const normalizeCode = (code: string): string => {
    const upper = code.toUpperCase()
    if (upper === 'GAD7') return 'GAD-7'
    if (upper === 'PHQ9') return 'PHQ-9'
    if (upper === 'PSS10') return 'PSS-10'
    return upper
  }
  
  const latestByType: Record<string, AssessmentRecord> = {}
  records.forEach((r: AssessmentRecord) => {
    const code = normalizeCode(r.assessment_code)
    if (!latestByType[code] || new Date(r.completed_at) > new Date(latestByType[code].completed_at)) {
      latestByType[code] = { ...r, assessment_code: code }
    }
  })

  const analysis = records.length > 0 ? generateComprehensiveAnalysis(records) : null

  const statusColors = {
    healthy: 'bg-green-50 border-green-200 text-green-800',
    mild: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    moderate: 'bg-orange-50 border-orange-200 text-orange-800',
    severe: 'bg-red-50 border-red-200 text-red-800',
    crisis: 'bg-red-100 border-red-300 text-red-900'
  }

  const statusIcons = {
    healthy: <CheckCircle className="h-6 w-6 text-green-600" />,
    mild: <Info className="h-6 w-6 text-yellow-600" />,
    moderate: <AlertTriangle className="h-6 w-6 text-orange-600" />,
    severe: <AlertTriangle className="h-6 w-6 text-red-600" />,
    crisis: <AlertTriangle className="h-6 w-6 text-red-700" />
  }

  const statusLabels = {
    healthy: 'Good Mental Health',
    mild: 'Mild Symptoms',
    moderate: 'Moderate Symptoms',
    severe: 'Significant Symptoms',
    crisis: 'Urgent Attention Needed'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Assessment Results</h1>
          <p className="text-muted-foreground">
            View your latest assessment scores and comprehensive analysis
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {records.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ClipboardList className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Assessments Completed</h3>
            <p className="text-muted-foreground text-center mb-4">
              Complete your first assessment to see your results and personalized recommendations.
            </p>
            <Link to="/assessments">
              <Button>
                Take an Assessment
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Comprehensive Analysis Card */}
          {analysis && (() => {
            // Check if this is from a comprehensive assessment (all 3 done on same day)
            const gad7Record = latestByType['GAD-7']
            const phq9Record = latestByType['PHQ-9']
            const pss10Record = latestByType['PSS-10']
            
            const isComprehensive = gad7Record && phq9Record && pss10Record && 
              new Date(gad7Record.completed_at).toDateString() === new Date(phq9Record.completed_at).toDateString() &&
              new Date(phq9Record.completed_at).toDateString() === new Date(pss10Record.completed_at).toDateString()
            
            // Generate professional treatment recommendations
            const treatmentResult = (gad7Record || phq9Record || pss10Record) ? 
              generateComprehensiveTreatments(
                gad7Record?.score ?? null,
                phq9Record?.score ?? null,
                pss10Record?.score ?? null
              ) : null
            
            return (
              <Card className={cn('border-2', statusColors[analysis.overallStatus])}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {statusIcons[analysis.overallStatus]}
                      <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                          {statusLabels[analysis.overallStatus]}
                          {isComprehensive && (
                            <Badge className="bg-blue-100 text-blue-700 text-xs">
                              <Layers className="h-3 w-3 mr-1" />
                              Comprehensive
                            </Badge>
                          )}
                        </CardTitle>
                        {analysis.primaryConcern && (
                          <CardDescription className="text-current opacity-80">
                            Primary Focus: {analysis.primaryConcern}
                          </CardDescription>
                        )}
                      </div>
                    </div>
                    <div className={cn(
                      'px-3 py-1 rounded-full text-sm font-medium',
                      analysis.riskLevel === 'low' && 'bg-green-200 text-green-800',
                      analysis.riskLevel === 'medium' && 'bg-yellow-200 text-yellow-800',
                      analysis.riskLevel === 'high' && 'bg-orange-200 text-orange-800',
                      analysis.riskLevel === 'critical' && 'bg-red-200 text-red-800'
                    )}>
                      {analysis.riskLevel.charAt(0).toUpperCase() + analysis.riskLevel.slice(1)} Risk
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Professional Treatment Summary */}
                  {treatmentResult && (
                    <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                      <div className="flex items-start gap-2 mb-2">
                        <Lightbulb className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-blue-800">Professional Assessment Summary</p>
                          <p className="text-sm text-blue-700 mt-1">{treatmentResult.summary}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Key Recommendations */}
                  {analysis.recommendations.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Key Recommendations:</h4>
                      <ul className="space-y-1">
                        {analysis.recommendations.slice(0, 4).map((rec, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysis.professionalHelpRecommended && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-white/50 border">
                      <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-sm">Professional Support Recommended</p>
                        <p className="text-xs text-muted-foreground">
                          Based on your scores, speaking with a mental health professional could be beneficial.
                        </p>
                      </div>
                    </div>
                  )}
                  
                  {/* Link to detailed treatment protocols */}
                  {isComprehensive && treatmentResult && treatmentResult.protocols.length > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground mb-2">
                        {treatmentResult.protocols.length} personalized treatment protocols available based on your comprehensive assessment.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })()}

          {/* Latest Assessment Scores */}
          <div>
            <h2 className="text-lg font-semibold mb-4">Latest Assessment Scores</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {['GAD-7', 'PHQ-9', 'PSS-10'].map(code => {
                const record = latestByType[code]
                const info = record ? getSeverityInfo(code, record.score) : null
                
                return (
                  <Card key={code} className={cn(!record && 'border-dashed opacity-60')}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'h-10 w-10 rounded-lg flex items-center justify-center',
                            record ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                          )}>
                            {severityConfig[code]?.icon || <ClipboardList className="h-5 w-5" />}
                          </div>
                          <div>
                            <CardTitle className="text-base">{code}</CardTitle>
                            <CardDescription className="text-xs">
                              {code === 'GAD-7' && 'Anxiety'}
                              {code === 'PHQ-9' && 'Depression'}
                              {code === 'PSS-10' && 'Stress'}
                            </CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {record ? (
                        <>
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-3xl font-bold">{record.score}</span>
                            <span className="text-sm text-muted-foreground">/ {info?.maxScore}</span>
                          </div>
                          <div className={cn(
                            'inline-flex px-2 py-1 rounded-full text-xs font-medium border',
                            info?.color
                          )}>
                            {info?.severity}
                          </div>
                          <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {new Date(record.completed_at).toLocaleDateString()}
                          </div>
                        </>
                      ) : (
                        <div className="text-center py-4">
                          <p className="text-sm text-muted-foreground mb-2">Not completed</p>
                          <Link to={`/assessments/${code.toLowerCase()}`}>
                            <Button size="sm" variant="outline">
                              Take Assessment
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Progress Trends - Data from Database */}
          {trends && trends.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Progress Trends
                  <span className="text-sm font-normal text-muted-foreground ml-2">
                    (Last 90 Days)
                  </span>
                </CardTitle>
                <CardDescription>
                  Track your mental health journey over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {['GAD-7', 'PHQ-9', 'PSS-10'].map(code => {
                    const trend = trends.find((t: AssessmentTrend) => 
                      t.assessment_code.toUpperCase() === code.replace('-', '') ||
                      t.assessment_code.toUpperCase() === code
                    )
                    const maxScore = code === 'GAD-7' ? 21 : code === 'PHQ-9' ? 27 : 40
                    const color = code === 'GAD-7' ? '#f59e0b' : code === 'PHQ-9' ? '#ef4444' : '#3b82f6'
                    const label = code === 'GAD-7' ? 'Anxiety' : code === 'PHQ-9' ? 'Depression' : 'Stress'

                    return (
                      <div key={code} className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={cn(
                              'h-8 w-8 rounded-lg flex items-center justify-center',
                              code === 'GAD-7' && 'bg-amber-100 text-amber-600',
                              code === 'PHQ-9' && 'bg-red-100 text-red-600',
                              code === 'PSS-10' && 'bg-blue-100 text-blue-600'
                            )}>
                              {code === 'GAD-7' && <Zap className="h-4 w-4" />}
                              {code === 'PHQ-9' && <Heart className="h-4 w-4" />}
                              {code === 'PSS-10' && <Brain className="h-4 w-4" />}
                            </div>
                            <div>
                              <p className="font-medium text-sm">{code}</p>
                              <p className="text-xs text-muted-foreground">{label}</p>
                            </div>
                          </div>
                          {trend && (
                            <TrendIndicator 
                              trend={trend.trend} 
                              change={trend.change_from_first} 
                            />
                          )}
                        </div>

                        {trend && trend.data_points.length >= 2 ? (
                          <>
                            <TrendChart 
                              dataPoints={trend.data_points} 
                              maxScore={maxScore} 
                              color={color} 
                            />
                            <div className="flex justify-between text-xs text-muted-foreground px-1">
                              <div>
                                <span className="font-medium">First:</span> {trend.data_points[0]?.score}
                              </div>
                              <div>
                                <span className="font-medium">Latest:</span> {trend.latest_score}
                              </div>
                              <div>
                                <span className="font-medium">Avg:</span> {trend.average_score.toFixed(1)}
                              </div>
                            </div>
                          </>
                        ) : trend && trend.data_points.length === 1 ? (
                          <div className="h-24 flex flex-col items-center justify-center text-center bg-muted/30 rounded-lg">
                            <p className="text-2xl font-bold">{trend.latest_score}</p>
                            <p className="text-xs text-muted-foreground">Only 1 assessment</p>
                            <p className="text-xs text-muted-foreground">Take another to see trends</p>
                          </div>
                        ) : (
                          <div className="h-24 flex flex-col items-center justify-center text-center bg-muted/30 rounded-lg">
                            <p className="text-sm text-muted-foreground">No data yet</p>
                            <Link to={`/assessments/${code.toLowerCase()}`}>
                              <Button size="sm" variant="link" className="mt-1">
                                Take Assessment
                              </Button>
                            </Link>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                {/* Summary Stats */}
                <div className="mt-6 pt-4 border-t grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">
                      {trends.reduce((sum: number, t: AssessmentTrend) => sum + t.data_points.length, 0)}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Assessments</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                      {trends.filter((t: AssessmentTrend) => t.trend === 'improving').length}
                    </p>
                    <p className="text-xs text-muted-foreground">Improving Areas</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {trends.filter((t: AssessmentTrend) => t.trend === 'stable').length}
                    </p>
                    <p className="text-xs text-muted-foreground">Stable Areas</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-amber-600">
                      {trends.filter((t: AssessmentTrend) => t.trend === 'worsening').length}
                    </p>
                    <p className="text-xs text-muted-foreground">Need Attention</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Dynamic Treatment Protocols - DYNAMICALLY GENERATED */}
          {records.length > 0 && (() => {
            // Get latest scores for each assessment type
            const normalizeCode = (code: string): string => {
              const upper = code.toUpperCase()
              if (upper === 'GAD7') return 'GAD-7'
              if (upper === 'PHQ9') return 'PHQ-9'
              if (upper === 'PSS10') return 'PSS-10'
              return upper
            }
            
            const latestByType: Record<string, AssessmentRecord> = {}
            records.forEach((r: AssessmentRecord) => {
              const code = normalizeCode(r.assessment_code)
              if (!latestByType[code] || new Date(r.completed_at) > new Date(latestByType[code].completed_at)) {
                latestByType[code] = r
              }
            })

            const gad7Record = latestByType['GAD-7']
            const phq9Record = latestByType['PHQ-9']
            const pss10Record = latestByType['PSS-10']
            
            const gad7Score = gad7Record?.score ?? null
            const phq9Score = phq9Record?.score ?? null
            const pss10Score = pss10Record?.score ?? null

            // Check if assessments were done on the same day (comprehensive assessment)
            const assessmentDates = [gad7Record, phq9Record, pss10Record]
              .filter(r => r)
              .map(r => new Date(r!.completed_at).toDateString())
            const allSameDay = assessmentDates.length >= 2 && 
              assessmentDates.every(d => d === assessmentDates[0])

            // Generate dynamic treatment protocols
            const treatmentResult: DynamicTreatmentResult = generateComprehensiveTreatments(
              gad7Score, phq9Score, pss10Score
            )

            if (treatmentResult.protocols.length === 0) return null

            return (
              <Card className="border-2 border-green-200">
                <CardHeader className="bg-green-50">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-green-600" />
                    Treatment Recommendations Based on History
                  </CardTitle>
                  <CardDescription>
                    Treatment approaches based on your individual assessment results
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  {/* Note about assessment timing */}
                  {!allSameDay && (gad7Score !== null || phq9Score !== null || pss10Score !== null) && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-yellow-800 text-sm font-medium">
                            These recommendations are based on assessments taken at different times
                          </p>
                          <p className="text-yellow-700 text-xs mt-1">
                            For more accurate and comprehensive treatment recommendations, 
                            take the <Link to="/assessments/comprehensive" className="underline font-medium">Comprehensive Assessment</Link> which 
                            evaluates all areas together.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Personalized Treatment Summary */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                      <Lightbulb className="h-5 w-5" />
                      Treatment Summary
                    </h4>
                    <p className="text-blue-700 text-sm">{treatmentResult.summary}</p>
                    {treatmentResult.professionalHelpRecommended && (
                      <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded text-yellow-800 text-sm">
                        <AlertTriangle className="h-4 w-4 inline mr-1" />
                        Professional support is recommended based on your symptom levels.
                      </div>
                    )}
                  </div>

                  <div className="space-y-6">
                    {treatmentResult.protocols.map((protocol: TreatmentProtocol) => (
                      <div key={protocol.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-lg text-green-800">{protocol.name}</h4>
                            <Badge 
                              variant="outline" 
                              className={
                                protocol.targetCategories.includes('anxiety')
                                  ? 'bg-orange-50 text-orange-700 border-orange-300'
                                  : protocol.targetCategories.includes('depression')
                                  ? 'bg-purple-50 text-purple-700 border-purple-300'
                                  : 'bg-blue-50 text-blue-700 border-blue-300'
                              }
                            >
                              {protocol.targetCategories.includes('anxiety') ? 'Anxiety' :
                               protocol.targetCategories.includes('depression') ? 'Depression' : 'Stress'}
                            </Badge>
                          </div>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300">
                            {protocol.duration}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-4">{protocol.description}</p>
                        
                        <div className="bg-gray-50 rounded-lg p-4 mb-3">
                          <h5 className="font-medium mb-2 flex items-center gap-2">
                            <Target className="h-4 w-4 text-primary" />
                            Step-by-Step Protocol
                          </h5>
                          <ul className="space-y-2">
                            {protocol.steps.map((step: string, stepIndex: number) => (
                              <li key={stepIndex} className="text-sm flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm">
                          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                            Effectiveness: {protocol.effectiveness}
                          </Badge>
                          {protocol.professionalGuidanceRecommended && (
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                              Professional guidance recommended
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Dynamic Selection Explanation */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-xs text-muted-foreground">
                      <strong>Based on your assessment history:</strong>
                      {gad7Record && ` GAD-7: ${gad7Score}/21 (${new Date(gad7Record.completed_at).toLocaleDateString()})`}
                      {phq9Record && ` • PHQ-9: ${phq9Score}/27 (${new Date(phq9Record.completed_at).toLocaleDateString()})`}
                      {pss10Record && ` • PSS-10: ${pss10Score}/40 (${new Date(pss10Record.completed_at).toLocaleDateString()})`}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row gap-3">
                    <Link to="/assessments/comprehensive" className="flex-1">
                      <Button variant="outline" className="w-full">
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Take Comprehensive Assessment
                      </Button>
                    </Link>
                    <Link to="/interventions" className="flex-1">
                      <Button className="w-full">
                        View Exercise Plan
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )
          })()}

          {/* Assessment History - Grouped by Session */}
          {(() => {
            // Group assessments by session based on time proximity
            // Comprehensive assessment: GAD-7, PHQ-9, PSS-10 completed within 15 minutes
            // Individual assessment: standalone assessment
            interface AssessmentSession {
              id: string
              dateObj: Date
              records: AssessmentRecord[]
              isComprehensive: boolean
              comprehensiveSessionId?: string
            }
            
            // Sort records by time (newest first for display, but process oldest first for grouping)
            const sortedRecords = [...records].sort((a, b) => 
              new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime()
            )
            
            const sessions: AssessmentSession[] = []
            
            // Build a map of record ID -> comprehensive session for precise matching
            const recordToComprehensiveSession = new Map<string, ComprehensiveSession>()
            if (comprehensiveSessions && comprehensiveSessions.length > 0) {
              comprehensiveSessions.forEach(cs => {
                // Map each individual record ID to its comprehensive session
                if (cs.gad7_record_id) recordToComprehensiveSession.set(cs.gad7_record_id, cs)
                if (cs.phq9_record_id) recordToComprehensiveSession.set(cs.phq9_record_id, cs)
                if (cs.pss10_record_id) recordToComprehensiveSession.set(cs.pss10_record_id, cs)
                if (cs.worry_pathway_record_id) recordToComprehensiveSession.set(cs.worry_pathway_record_id, cs)
              })
            }
            
            // Group records by their comprehensive session, or as standalone
            const comprehensiveSessionGroups = new Map<string, { session: ComprehensiveSession; records: AssessmentRecord[] }>()
            
            sortedRecords.forEach((record: AssessmentRecord) => {
              const matchingCompSession = recordToComprehensiveSession.get(record.id)
              
              if (matchingCompSession) {
                // This record belongs to a comprehensive session
                const existing = comprehensiveSessionGroups.get(matchingCompSession.id)
                if (existing) {
                  existing.records.push(record)
                } else {
                  comprehensiveSessionGroups.set(matchingCompSession.id, {
                    session: matchingCompSession,
                    records: [record]
                  })
                }
              } else {
                // Standalone assessment - create individual session
                sessions.push({
                  id: `standalone-${record.id}`,
                  dateObj: new Date(record.completed_at),
                  records: [record],
                  isComprehensive: false
                })
              }
            })
            
            // Convert comprehensive session groups to AssessmentSession objects
            comprehensiveSessionGroups.forEach((group, csId) => {
              const earliestRecord = group.records.reduce((earliest, r) => 
                new Date(r.completed_at) < new Date(earliest.completed_at) ? r : earliest
              )
              sessions.push({
                id: `comprehensive-${csId}`,
                dateObj: new Date(earliestRecord.completed_at),
                records: group.records,
                isComprehensive: true,
                comprehensiveSessionId: csId
              })
            })
            
            // Sort sessions by date (newest first for display)
            sessions.sort((a, b) => b.dateObj.getTime() - a.dateObj.getTime())
            
            return (
              <Card>
                <CardHeader>
                  <CardTitle>Assessment History</CardTitle>
                  <CardDescription>Your completed assessments grouped by session</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sessions.slice(0, 10).map((session) => (
                      <div 
                        key={session.id} 
                        className={cn(
                          "rounded-lg border",
                          session.isComprehensive ? "border-blue-200 bg-blue-50/30" : "border-gray-200 bg-muted/30",
                          session.isComprehensive && session.comprehensiveSessionId && "cursor-pointer hover:border-blue-400 hover:shadow-md transition-all"
                        )}
                        onClick={() => {
                          if (session.isComprehensive && session.comprehensiveSessionId) {
                            loadSessionDetails(session.comprehensiveSessionId)
                          }
                        }}
                      >
                        {/* Session Header */}
                        <div className={cn(
                          "flex items-center justify-between p-3 border-b",
                          session.isComprehensive ? "border-blue-200 bg-blue-50" : "border-gray-200"
                        )}>
                          <div className="flex items-center gap-2">
                            {session.isComprehensive ? (
                              <>
                                <Layers className="h-5 w-5 text-blue-600" />
                                <div>
                                  <span className="font-semibold text-blue-800">Comprehensive Assessment</span>
                                  <Badge className="ml-2 bg-blue-100 text-blue-700 text-xs">
                                    {session.records.length} assessments
                                  </Badge>
                                  {session.comprehensiveSessionId && (
                                    <Badge className="ml-2 bg-green-100 text-green-700 text-xs">
                                      Click to view details
                                    </Badge>
                                  )}
                                </div>
                              </>
                            ) : (
                              <>
                                <Calendar className="h-5 w-5 text-muted-foreground" />
                                <span className="font-medium">
                                  {session.records.length === 1 ? 'Individual Assessment' : `${session.records.length} Assessments`}
                                </span>
                              </>
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {session.dateObj.toLocaleDateString()}
                          </span>
                        </div>
                        
                        {/* Session Records */}
                        <div className="p-3 space-y-2">
                          {session.records.map((record: AssessmentRecord, recordIndex: number) => {
                            const info = getSeverityInfo(record.assessment_code, record.score)
                            return (
                              <div key={recordIndex} className="flex items-center justify-between p-2 rounded bg-white/50">
                                <div className="flex items-center gap-3">
                                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                    {info.icon}
                                  </div>
                                  <div>
                                    <p className="font-medium text-sm">{record.assessment_name || record.assessment_code}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {new Date(record.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-bold text-sm">{record.score}</p>
                                  <p className={cn(
                                    'text-xs px-2 py-0.5 rounded-full inline-block',
                                    info.color
                                  )}>
                                    {info.severity}
                                  </p>
                                </div>
                              </div>
                            )
                          })}
                          
                          {/* Comprehensive Session Summary */}
                          {session.isComprehensive && (
                            <div className="mt-3 pt-3 border-t border-blue-200">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-blue-700 font-medium">
                                  Complete mental health snapshot
                                </span>
                                <Link to="/assessments/comprehensive">
                                  <Button size="sm" variant="outline" className="h-7 text-xs border-blue-300 text-blue-700">
                                    <RefreshCw className="h-3 w-3 mr-1" />
                                    Retake
                                  </Button>
                                </Link>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )
          })()}

          {/* Retake Assessments */}
          <Card className="bg-muted/30">
            <CardContent className="flex items-center justify-between p-4">
              <div>
                <h3 className="font-semibold">Track Your Progress</h3>
                <p className="text-sm text-muted-foreground">
                  Regular assessments help monitor your mental health journey
                </p>
              </div>
              <Link to="/assessments">
                <Button>
                  Take New Assessment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </>
      )}

      {/* Comprehensive Session Detail Dialog */}
      <Dialog open={!!selectedSession} onOpenChange={(open) => !open && setSelectedSession(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {isLoadingSession ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : selectedSession && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Layers className="h-5 w-5 text-blue-600" />
                  Comprehensive Assessment Results
                </DialogTitle>
                <DialogDescription>
                  Completed on {new Date(selectedSession.completed_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                {/* Overall Status */}
                <div className={cn(
                  "p-4 rounded-lg border-2",
                  selectedSession.overall_status === 'healthy' && "bg-green-50 border-green-200",
                  selectedSession.overall_status === 'mild' && "bg-yellow-50 border-yellow-200",
                  selectedSession.overall_status === 'moderate' && "bg-orange-50 border-orange-200",
                  selectedSession.overall_status === 'severe' && "bg-red-50 border-red-200"
                )}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">Overall Status</h4>
                    <Badge className={cn(
                      selectedSession.risk_level === 'low' && "bg-green-100 text-green-800",
                      selectedSession.risk_level === 'medium' && "bg-yellow-100 text-yellow-800",
                      selectedSession.risk_level === 'high' && "bg-orange-100 text-orange-800",
                      selectedSession.risk_level === 'critical' && "bg-red-100 text-red-800"
                    )}>
                      {selectedSession.risk_level.charAt(0).toUpperCase() + selectedSession.risk_level.slice(1)} Risk
                    </Badge>
                  </div>
                  <p className="text-sm capitalize">{selectedSession.overall_status.replace('_', ' ')}</p>
                  {selectedSession.primary_concern && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Primary Concern: {selectedSession.primary_concern}
                    </p>
                  )}
                </div>

                {/* Score Summary */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 rounded-lg bg-orange-50 border border-orange-200">
                    <Zap className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                    <div className="text-xl font-bold">{selectedSession.gad7_score ?? '-'}/21</div>
                    <div className="text-xs text-muted-foreground">GAD-7 Anxiety</div>
                    {selectedSession.gad7_severity && (
                      <Badge variant="outline" className="mt-1 text-xs">{selectedSession.gad7_severity}</Badge>
                    )}
                  </div>
                  <div className="text-center p-3 rounded-lg bg-blue-50 border border-blue-200">
                    <Heart className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                    <div className="text-xl font-bold">{selectedSession.phq9_score ?? '-'}/27</div>
                    <div className="text-xs text-muted-foreground">PHQ-9 Depression</div>
                    {selectedSession.phq9_severity && (
                      <Badge variant="outline" className="mt-1 text-xs">{selectedSession.phq9_severity}</Badge>
                    )}
                  </div>
                  <div className="text-center p-3 rounded-lg bg-green-50 border border-green-200">
                    <Target className="h-6 w-6 text-green-600 mx-auto mb-1" />
                    <div className="text-xl font-bold">{selectedSession.pss10_score ?? '-'}/40</div>
                    <div className="text-xs text-muted-foreground">PSS-10 Stress</div>
                    {selectedSession.pss10_severity && (
                      <Badge variant="outline" className="mt-1 text-xs">{selectedSession.pss10_severity}</Badge>
                    )}
                  </div>
                </div>

                {/* Worry Pathway Results */}
                {selectedSession.worry_pathway_type && (
                  <div className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                    <h4 className="font-semibold flex items-center gap-2 mb-2">
                      <Brain className="h-5 w-5 text-purple-600" />
                      Worry Pathway: {selectedSession.worry_pathway_type.charAt(0).toUpperCase() + selectedSession.worry_pathway_type.slice(1)}
                    </h4>
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Cortex (Cognitive)</span>
                          <span>{selectedSession.worry_cortex_score ? Math.round((selectedSession.worry_cortex_score / 30) * 100) : 0}%</span>
                        </div>
                        <Progress value={selectedSession.worry_cortex_score ? (selectedSession.worry_cortex_score / 30) * 100 : 0} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Amygdala (Somatic)</span>
                          <span>{selectedSession.worry_amygdala_score ? Math.round((selectedSession.worry_amygdala_score / 30) * 100) : 0}%</span>
                        </div>
                        <Progress value={selectedSession.worry_amygdala_score ? (selectedSession.worry_amygdala_score / 30) * 100 : 0} className="h-2" />
                      </div>
                    </div>
                    {selectedSession.worry_summary && (
                      <p className="text-sm text-purple-800">{selectedSession.worry_summary}</p>
                    )}
                  </div>
                )}

                {/* Treatment Summary */}
                {selectedSession.treatment_summary && (
                  <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                    <h4 className="font-semibold flex items-center gap-2 mb-2">
                      <Lightbulb className="h-5 w-5 text-blue-600" />
                      Treatment Summary
                    </h4>
                    <p className="text-sm text-blue-800">{selectedSession.treatment_summary}</p>
                  </div>
                )}

                {/* Treatment Protocols */}
                {selectedSession.treatment_protocols && selectedSession.treatment_protocols.length > 0 && (
                  <div>
                    <h4 className="font-semibold flex items-center gap-2 mb-3">
                      <Target className="h-5 w-5 text-green-600" />
                      Recommended Treatment Protocols
                    </h4>
                    <div className="space-y-2">
                      {selectedSession.treatment_protocols.map((protocol, index) => (
                        <div key={index} className="p-3 rounded-lg border bg-white">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-sm">{protocol.name}</p>
                              <p className="text-xs text-muted-foreground mt-1">{protocol.description}</p>
                            </div>
                            <div className="flex gap-1">
                              {protocol.targetCategories?.map((cat, i) => (
                                <Badge key={i} variant="outline" className="text-xs">{cat}</Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Professional Help Warning */}
                {selectedSession.professional_help_recommended && (
                  <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-sm text-yellow-800">Professional Support Recommended</p>
                        <p className="text-xs text-yellow-700 mt-1">
                          Based on your assessment results, we recommend consulting with a mental health professional for comprehensive support.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
