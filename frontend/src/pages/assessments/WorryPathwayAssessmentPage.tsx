import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Brain,
  Zap,
  GitMerge,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Info,
  AlertTriangle,
  Lightbulb,
  Target,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Loader2,
  History,
  RefreshCw
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { api } from '@/lib/api'
import {
  PATHWAY_INFO,
  PATHWAY_EDUCATION,
  calculatePathwayResult,
  getShuffledQuestions,
  generateDynamicTreatmentProtocols,
  generateTreatmentSummary,
  WorryPathwayQuestion,
  PathwayResult,
  TreatmentProtocol
} from '@/data/worryPathwayAssessment'

type ViewState = 'intro' | 'education' | 'assessment' | 'results'

const ANSWER_OPTIONS = [
  { value: 0, label: 'Never' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
  { value: 3, label: 'Always' }
]

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  Zap,
  GitMerge
}

function EducationSection({ expanded, onToggle, title, content }: {
  expanded: boolean
  onToggle: () => void
  title: string
  content: string
}) {
  return (
    <Card className="mb-4">
      <CardHeader 
        className="cursor-pointer pb-3" 
        onClick={onToggle}
      >
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            {title}
          </CardTitle>
          {expanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-0">
          <div className="prose prose-sm max-w-none">
            {content.split('\n\n').map((paragraph, i) => (
              <p key={i} className="text-muted-foreground mb-3 whitespace-pre-line">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

function QuestionCard({ 
  question, 
  questionNumber, 
  totalQuestions,
  selectedAnswer,
  onAnswer 
}: {
  question: WorryPathwayQuestion
  questionNumber: number
  totalQuestions: number
  selectedAnswer: number | undefined
  onAnswer: (value: number) => void
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="outline">Question {questionNumber} of {totalQuestions}</Badge>
          <Badge variant="secondary" className="text-xs">
            {question.category}
          </Badge>
        </div>
        <CardTitle className="text-lg">{question.text}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {ANSWER_OPTIONS.map(option => (
            <Button
              key={option.value}
              variant={selectedAnswer === option.value ? 'default' : 'outline'}
              className="h-auto py-3"
              onClick={() => onAnswer(option.value)}
            >
              <span className="font-medium">{option.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function ResultsView({ result, onRetake, isSaving, saveError }: { 
  result: PathwayResult
  onRetake: () => void
  isSaving?: boolean
  saveError?: string | null
}) {
  const pathwayInfo = PATHWAY_INFO[result.pathway]
  const Icon = ICON_MAP[pathwayInfo.icon] || Brain
  
  const maxScore = 30 // 10 questions * 3 max per question
  const cortexPercentage = Math.round((result.cortexScore / maxScore) * 100)
  const amygdalaPercentage = Math.round((result.amygdalaScore / maxScore) * 100)
  
  // DYNAMIC TREATMENT GENERATION based on assessment results
  // Treatment protocols are selected and prioritized based on:
  // 1. The dominant pathway (cortex, amygdala, or mixed)
  // 2. The severity of symptoms (based on percentage scores)
  // 3. The balance between pathways
  const dynamicTreatmentProtocols = generateDynamicTreatmentProtocols(
    result.pathway,
    result.cortexScore,
    result.amygdalaScore,
    maxScore
  )
  
  // Generate personalized treatment summary based on scores
  const treatmentSummary = generateTreatmentSummary(
    result.pathway,
    result.cortexScore,
    result.amygdalaScore,
    maxScore
  )

  const getColorClass = (pathway: string) => {
    switch (pathway) {
      case 'cortex': return 'text-purple-600 bg-purple-50 border-purple-200'
      case 'amygdala': return 'text-orange-600 bg-orange-50 border-orange-200'
      case 'mixed': return 'text-blue-600 bg-blue-50 border-blue-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="space-y-6">
      {/* Save Status */}
      {isSaving && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-blue-50 p-3 rounded-lg">
          <Loader2 className="h-4 w-4 animate-spin" />
          Saving your results...
        </div>
      )}
      {saveError && (
        <div className="flex items-center gap-2 text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg">
          <AlertTriangle className="h-4 w-4" />
          {saveError}
        </div>
      )}
      {!isSaving && !saveError && (
        <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 p-3 rounded-lg">
          <CheckCircle className="h-4 w-4" />
          Results saved to your assessment history
        </div>
      )}

      {/* Primary Result */}
      <Card className={`border-2 ${getColorClass(result.pathway)}`}>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-full ${result.pathway === 'cortex' ? 'bg-purple-100' : result.pathway === 'amygdala' ? 'bg-orange-100' : 'bg-blue-100'}`}>
              <Icon className={`h-10 w-10 ${result.pathway === 'cortex' ? 'text-purple-600' : result.pathway === 'amygdala' ? 'text-orange-600' : 'text-blue-600'}`} />
            </div>
            <div>
              <CardTitle className="text-2xl">
                {pathwayInfo.name}
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">{result.description}</p>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-primary" />
            Score Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Cortex Score */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                <span className="font-medium">Cortex Pathway</span>
              </div>
              <span className="font-bold text-purple-600">{cortexPercentage}%</span>
            </div>
            <Progress value={cortexPercentage} className="h-3 bg-purple-100" />
            <p className="text-sm text-muted-foreground mt-1">
              Score: {result.cortexScore} / {maxScore} (Thought-based worry)
            </p>
          </div>

          {/* Amygdala Score */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-orange-600" />
                <span className="font-medium">Amygdala Pathway</span>
              </div>
              <span className="font-bold text-orange-600">{amygdalaPercentage}%</span>
            </div>
            <Progress value={amygdalaPercentage} className="h-3 bg-orange-100" />
            <p className="text-sm text-muted-foreground mt-1">
              Score: {result.amygdalaScore} / {maxScore} (Physical/emotional response)
            </p>
          </div>

          {/* Visual Comparison */}
          <div className="p-4 rounded-lg bg-muted/50">
            <h4 className="font-medium mb-3">Pathway Balance</h4>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-8 bg-purple-200 rounded-l-full" style={{ width: `${cortexPercentage}%` }}>
                <div className="h-full bg-purple-500 rounded-l-full flex items-center justify-center text-white text-xs font-medium">
                  {cortexPercentage > 20 && 'Cortex'}
                </div>
              </div>
              <div className="flex-1 h-8 bg-orange-200 rounded-r-full" style={{ width: `${amygdalaPercentage}%` }}>
                <div className="h-full bg-orange-500 rounded-r-full flex items-center justify-center text-white text-xs font-medium">
                  {amygdalaPercentage > 20 && 'Amygdala'}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Characteristics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            Your Anxiety Characteristics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.characteristics.map((char, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                <p className="font-medium">{char}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Recommended Strategies */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            Recommended Strategies
          </CardTitle>
          <CardDescription>
            Based on your primary pathway, these strategies are most likely to be effective
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {result.recommendedStrategies.map((strategy, i) => (
              <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <div className="p-1 rounded-full bg-primary/10">
                  <Target className="h-4 w-4 text-primary" />
                </div>
                <p className="font-medium">{strategy}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Evidence-Based Treatment Protocols - DYNAMICALLY GENERATED */}
      {dynamicTreatmentProtocols.length > 0 && (
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-green-50">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-green-600" />
              Personalized Treatment Protocols
            </CardTitle>
            <CardDescription>
              These treatment approaches are specifically selected based on your assessment results
              (Cortex: {cortexPercentage}%, Amygdala: {amygdalaPercentage}%)
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Personalized Treatment Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Your Personalized Treatment Plan
              </h4>
              <p className="text-blue-700 text-sm">{treatmentSummary}</p>
            </div>
            
            <div className="space-y-6">
              {dynamicTreatmentProtocols.map((protocol: TreatmentProtocol, index: number) => (
                <div key={index} className="border rounded-lg p-4 bg-white">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-lg text-green-800">{protocol.name}</h4>
                      {/* Show which pathway this protocol targets */}
                      <Badge 
                        variant="outline" 
                        className={
                          protocol.targetPathway === 'cortex' 
                            ? 'bg-purple-50 text-purple-700 border-purple-300' 
                            : protocol.targetPathway === 'amygdala'
                            ? 'bg-orange-50 text-orange-700 border-orange-300'
                            : 'bg-blue-50 text-blue-700 border-blue-300'
                        }
                      >
                        {protocol.targetPathway === 'cortex' ? 'Cognitive' : 
                         protocol.targetPathway === 'amygdala' ? 'Somatic' : 'Integrated'}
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
                  </div>
                </div>
              ))}
            </div>
            
            {/* Dynamic Selection Explanation */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs text-muted-foreground">
                <strong>How these protocols were selected:</strong> Based on your scores 
                (Cortex pathway: {cortexPercentage}%, Amygdala pathway: {amygdalaPercentage}%), 
                we selected {dynamicTreatmentProtocols.length} protocols that are most effective 
                for your specific anxiety profile. As your symptoms change, retake the assessment 
                to receive updated recommendations.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Important Note */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-800">Important Note</h3>
              <p className="text-sm text-yellow-700 mt-1">
                This assessment is for educational purposes and self-understanding. It is not a clinical diagnosis. 
                If you are experiencing significant anxiety, please consult with a mental health professional who can 
                provide personalized assessment and treatment.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button onClick={onRetake} variant="outline" className="flex-1">
          Retake Assessment
        </Button>
        <Link to="/interventions" className="flex-1">
          <Button className="w-full">
            Explore Interventions
          </Button>
        </Link>
      </div>
    </div>
  )
}

// Interface for historical assessment result from API
interface HistoricalResult {
  id: string
  pathway: 'cortex' | 'amygdala' | 'mixed'
  cortex_score: number
  amygdala_score: number
  completed_at: string
}

export default function WorryPathwayAssessmentPage() {
  const [searchParams] = useSearchParams()
  const showHistory = searchParams.get('view') === 'history'
  
  const [view, setView] = useState<ViewState>('intro')
  const [questions, setQuestions] = useState<WorryPathwayQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<PathwayResult | null>(null)
  const [expandedEducation, setExpandedEducation] = useState<string | null>('introduction')
  const [startTime, setStartTime] = useState<number>(0)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const queryClient = useQueryClient()

  // Query to fetch the latest Worry Pathway assessment result
  const { data: latestResult } = useQuery({
    queryKey: ['worryPathwayLatest'],
    queryFn: async () => {
      try {
        const response = await api.get('/assessments/worry-pathway/latest/')
        return response.data as HistoricalResult
      } catch {
        return null
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // If URL has ?view=history and we have a result, show it
  useEffect(() => {
    if (showHistory && latestResult && !result) {
      const pathwayKey = latestResult.pathway as 'cortex' | 'amygdala' | 'mixed'
      const pathwayInfo = PATHWAY_INFO[pathwayKey]
      const historicalPathwayResult: PathwayResult = {
        pathway: pathwayKey,
        cortexScore: latestResult.cortex_score,
        amygdalaScore: latestResult.amygdala_score,
        totalQuestions: 20,
        description: pathwayInfo.description,
        descriptionCn: pathwayInfo.descriptionCn,
        characteristics: pathwayInfo.characteristics,
        characteristicsCn: pathwayInfo.characteristicsCn,
        recommendedStrategies: pathwayInfo.recommendedStrategies,
        recommendedStrategiesCn: pathwayInfo.recommendedStrategiesCn
      }
      setResult(historicalPathwayResult)
      setView('results')
    }
  }, [showHistory, latestResult, result])

  // Mutation to save assessment result to database
  const saveResultMutation = useMutation({
    mutationFn: async (data: { 
      answers: number[]
      pathway: string
      cortexScore: number
      amygdalaScore: number
      totalScore: number
      duration: number
    }) => {
      const response = await api.post('/assessments/worry-pathway/submit/', {
        answers: data.answers,
        pathway: data.pathway,
        cortex_score: data.cortexScore,
        amygdala_score: data.amygdalaScore,
        duration_seconds: data.duration
      })
      return response.data
    },
    onSuccess: () => {
      // Invalidate assessment history to refresh data
      queryClient.invalidateQueries({ queryKey: ['assessmentHistory'] })
      queryClient.invalidateQueries({ queryKey: ['assessmentTrends'] })
      setIsSaving(false)
      setSaveError(null)
    },
    onError: (error: Error) => {
      console.error('Failed to save assessment:', error)
      setIsSaving(false)
      setSaveError('Failed to save result. Your result is still displayed but may not be saved.')
    }
  })

  const startAssessment = () => {
    setQuestions(getShuffledQuestions())
    setCurrentQuestionIndex(0)
    setAnswers({})
    setStartTime(Date.now())
    setView('assessment')
  }

  const handleAnswer = (value: number) => {
    const question = questions[currentQuestionIndex]
    setAnswers(prev => ({ ...prev, [question.id]: value }))
    
    // Auto-advance after a short delay
    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1)
      }
    }, 300)
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    } else {
      // Calculate results
      const pathwayResult = calculatePathwayResult(answers)
      setResult(pathwayResult)
      setView('results')

      // Save to database
      const duration = Math.round((Date.now() - startTime) / 1000)
      const answerValues = Object.values(answers)
      
      setIsSaving(true)
      saveResultMutation.mutate({
        answers: answerValues,
        pathway: pathwayResult.pathway,
        cortexScore: pathwayResult.cortexScore,
        amygdalaScore: pathwayResult.amygdalaScore,
        totalScore: pathwayResult.cortexScore + pathwayResult.amygdalaScore,
        duration
      })
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleRetake = () => {
    setView('intro')
    setResult(null)
    setAnswers({})
  }

  const progress = questions.length > 0 
    ? ((currentQuestionIndex + 1) / questions.length) * 100 
    : 0

  const currentQuestion = questions[currentQuestionIndex]
  const isCurrentAnswered = currentQuestion && answers[currentQuestion.id] !== undefined

  return (
    <div className="container mx-auto py-6 max-w-3xl">
      {/* Header */}
      <div className="mb-6">
        <Link to="/assessments">
          <Button variant="ghost" size="sm" className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Assessments
          </Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Brain className="h-7 w-7 text-primary" />
          Worry Pathway Assessment
        </h1>
        <p className="text-muted-foreground">
          Discover whether your anxiety originates from the Cortex or Amygdala pathway
        </p>
      </div>

      {/* Intro View */}
      {view === 'intro' && (
        <div className="space-y-6">
          {/* Hero Card */}
          <Card className="bg-gradient-to-r from-purple-50 to-orange-50 border-purple-200">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex gap-2">
                  <div className="p-3 rounded-full bg-purple-100">
                    <Brain className="h-8 w-8 text-purple-600" />
                  </div>
                  <div className="p-3 rounded-full bg-orange-100">
                    <Zap className="h-8 w-8 text-orange-600" />
                  </div>
                </div>
                <div>
                  <h2 className="text-xl font-semibold mb-2">Two Pathways of Anxiety</h2>
                  <p className="text-muted-foreground">
                    Based on the neuroscience research by Dr. Catherine Pittman, anxiety can originate from 
                    two different brain pathways: the <strong>Cortex</strong> (thinking/worry) or the 
                    <strong> Amygdala</strong> (emotional/physical response). Understanding your primary 
                    pathway helps you choose the most effective treatment strategies.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Two Pathways Comparison */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="border-purple-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Brain className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Cortex Pathway</CardTitle>
                    <CardDescription>Thought-based anxiety</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                    <span>Anxiety starts with thoughts</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                    <span>Worry, rumination, "what-if" thinking</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                    <span>You can explain what you're anxious about</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-orange-200">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-orange-100">
                    <Zap className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-base">Amygdala Pathway</CardTitle>
                    <CardDescription>Physical/emotional response</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                    <span>Anxiety starts with physical sensations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                    <span>Sudden panic, fight-flight-freeze</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                    <span>Often don't know why you're anxious</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Assessment Info */}
          <Card>
            <CardHeader>
              <CardTitle>About This Assessment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 text-sm">
                <Badge variant="outline">20 Questions</Badge>
                <Badge variant="outline">5-10 Minutes</Badge>
              </div>
              <p className="text-muted-foreground">
                This assessment will help you understand which anxiety pathway is more active in your brain. 
                Answer each question based on your typical experience, not just how you feel today.
              </p>
            </CardContent>
          </Card>

          {/* View Previous Results - Show if user has completed before */}
          {latestResult && (
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <History className="h-6 w-6 text-blue-600" />
                    <div>
                      <h3 className="font-semibold text-blue-800">Previous Assessment Available</h3>
                      <p className="text-sm text-blue-600">
                        Last completed: {new Date(latestResult.completed_at).toLocaleDateString()}
                        {' • '}
                        Result: <span className="font-medium capitalize">{latestResult.pathway}</span> Pathway
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    className="border-blue-300 text-blue-700 hover:bg-blue-100"
                    onClick={() => {
                      const pathwayKey = latestResult.pathway as 'cortex' | 'amygdala' | 'mixed'
                      const pathwayInfo = PATHWAY_INFO[pathwayKey]
                      setResult({
                        pathway: pathwayKey,
                        cortexScore: latestResult.cortex_score,
                        amygdalaScore: latestResult.amygdala_score,
                        totalQuestions: 20,
                        description: pathwayInfo.description,
                        descriptionCn: pathwayInfo.descriptionCn,
                        characteristics: pathwayInfo.characteristics,
                        characteristicsCn: pathwayInfo.characteristicsCn,
                        recommendedStrategies: pathwayInfo.recommendedStrategies,
                        recommendedStrategiesCn: pathwayInfo.recommendedStrategiesCn
                      })
                      setView('results')
                    }}
                  >
                    View Results
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button onClick={() => setView('education')} variant="outline" className="flex-1">
              <BookOpen className="h-4 w-4 mr-2" />
              Learn More First
            </Button>
            <Button onClick={startAssessment} className="flex-1">
              {latestResult ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retake Assessment
                </>
              ) : (
                <>
                  Start Assessment
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Education View */}
      {view === 'education' && (
        <div className="space-y-4">
          <EducationSection
            expanded={expandedEducation === 'introduction'}
            onToggle={() => setExpandedEducation(expandedEducation === 'introduction' ? null : 'introduction')}
            title={PATHWAY_EDUCATION.introduction.title}
            content={PATHWAY_EDUCATION.introduction.content}
          />
          <EducationSection
            expanded={expandedEducation === 'cortex'}
            onToggle={() => setExpandedEducation(expandedEducation === 'cortex' ? null : 'cortex')}
            title={PATHWAY_EDUCATION.cortexExplanation.title}
            content={PATHWAY_EDUCATION.cortexExplanation.content}
          />
          <EducationSection
            expanded={expandedEducation === 'amygdala'}
            onToggle={() => setExpandedEducation(expandedEducation === 'amygdala' ? null : 'amygdala')}
            title={PATHWAY_EDUCATION.amygdalaExplanation.title}
            content={PATHWAY_EDUCATION.amygdalaExplanation.content}
          />
          <EducationSection
            expanded={expandedEducation === 'whyItMatters'}
            onToggle={() => setExpandedEducation(expandedEducation === 'whyItMatters' ? null : 'whyItMatters')}
            title={PATHWAY_EDUCATION.whyItMatters.title}
            content={PATHWAY_EDUCATION.whyItMatters.content}
          />

          <div className="flex gap-4 pt-4">
            <Button onClick={() => setView('intro')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button onClick={startAssessment} className="flex-1">
              Start Assessment
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Assessment View */}
      {view === 'assessment' && currentQuestion && (
        <div className="space-y-6">
          {/* Progress */}
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{currentQuestionIndex + 1} / {questions.length}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Question */}
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={questions.length}
            selectedAnswer={answers[currentQuestion.id]}
            onAnswer={handleAnswer}
          />

          {/* Navigation */}
          <div className="flex justify-between">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            <Button
              onClick={handleNext}
              disabled={!isCurrentAnswered}
            >
              {currentQuestionIndex === questions.length - 1 ? 'See Results' : 'Next'}
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Results View */}
      {view === 'results' && result && (
        <ResultsView 
          result={result} 
          onRetake={handleRetake} 
          isSaving={isSaving}
          saveError={saveError}
        />
      )}
    </div>
  )
}
