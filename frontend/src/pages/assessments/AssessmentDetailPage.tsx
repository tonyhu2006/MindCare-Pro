import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, CheckCircle, Loader2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { cn, getSeverityColor } from '@/lib/utils'

interface QuestionOption {
  value: number
  label: string
}

interface Question {
  id: number
  text: string
  options: QuestionOption[]
  reverse_scored?: boolean
  is_suicide_risk_question?: boolean
}

interface ScoringRules {
  max_score: number
  thresholds: { min: number; max: number; level: string; label: string }[]
  interpretations: Record<string, string>
}

interface AssessmentDetail {
  id: string
  code: string
  name: string
  description: string
  category: string
  questions: Question[]
  scoring_rules: ScoringRules
  estimated_duration_minutes: number
  has_suicide_risk_question: boolean
}

export default function AssessmentDetailPage() {
  const { type } = useParams<{ type: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<{
    score: number
    total_score?: number
    severity: string
    interpretation: string
    recommendations: (string | { message: string })[]
  } | null>(null)

  const { data: assessment, isLoading } = useQuery({
    queryKey: ['assessment', type],
    queryFn: async () => {
      const response = await api.get(`/assessments/${type}/`)
      return response.data.data as AssessmentDetail
    },
  })

  const submitMutation = useMutation({
    mutationFn: async (data: { answers: number[] }) => {
      const response = await api.post(`/assessments/${type}/submit/`, data)
      return response.data.data
    },
    onSuccess: (data) => {
      setResult(data)
      // Invalidate assessment history so My Results page shows the new record
      queryClient.invalidateQueries({ queryKey: ['assessmentHistory'] })
      queryClient.invalidateQueries({ queryKey: ['assessmentTrends'] })
      toast({
        title: 'Assessment Saved',
        description: `Your ${assessment?.name || type} assessment has been saved successfully.`,
      })
    },
    onError: (error: Error & { response?: { data?: { error?: { message?: string; details?: Record<string, string[]> } } } }) => {
      const errorMessage = error.response?.data?.error?.message || 'Failed to submit assessment. Please try again.'
      const details = error.response?.data?.error?.details
      console.error('Assessment submission error:', error.response?.data || error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: details ? `${errorMessage}: ${JSON.stringify(details)}` : errorMessage,
      })
    },
  })

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!assessment) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Assessment not found</p>
        <Button variant="link" onClick={() => navigate('/assessments')}>
          Back to assessments
        </Button>
      </div>
    )
  }

  const questions = assessment.questions || []
  const progress = questions.length > 0 ? ((currentQuestion + 1) / questions.length) * 100 : 0
  const currentQ = questions[currentQuestion]
  const isLastQuestion = currentQuestion === questions.length - 1
  // Use index as fallback if question doesn't have an id
  const questionId = currentQ?.id !== undefined ? String(currentQ.id) : String(currentQuestion)
  // Check if answer exists - handle value 0 correctly
  const canProceed = questionId in answers

  const handleAnswer = (value: number) => {
    setAnswers((prev: Record<string, number>) => ({ ...prev, [questionId]: value }))
  }

  const handleNext = () => {
    if (isLastQuestion) {
      // Convert answers to array format for backend
      // Use same ID logic as questionId calculation
      const answersArray = questions.map((q: Question, index: number) => {
        const qId = q.id !== undefined ? String(q.id) : String(index)
        return answers[qId] ?? 0
      })
      submitMutation.mutate({ answers: answersArray })
    } else {
      setCurrentQuestion((prev: number) => prev + 1)
    }
  }

  const handlePrevious = () => {
    setCurrentQuestion((prev: number) => Math.max(0, prev - 1))
  }

  // Show result
  if (result) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle>Assessment Complete</CardTitle>
            <CardDescription>{assessment.name}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-4xl font-bold">{result.score ?? result.total_score}</p>
              <p className={cn('text-lg font-medium capitalize mt-2 px-3 py-1 rounded-full inline-block', getSeverityColor(result.severity))}>
                {result.severity}
              </p>
            </div>

            <div>
              <h3 className="font-medium mb-2">Interpretation</h3>
              <p className="text-muted-foreground">{result.interpretation}</p>
            </div>

            {result.recommendations?.length > 0 && (
              <div>
                <h3 className="font-medium mb-2">Recommendations</h3>
                <ul className="space-y-2">
                  {result.recommendations.map((rec: string | { message: string }, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <span className="text-primary">•</span>
                      {typeof rec === 'string' ? rec : rec.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <Button variant="outline" onClick={() => navigate('/assessments')} className="flex-1">
                Back to Assessments
              </Button>
              <Button onClick={() => navigate('/dashboard')} className="flex-1">
                Go to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/assessments')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">{assessment.name}</h1>
          <p className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{currentQ.text}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQ.options.map((option: QuestionOption) => (
            <button
              key={option.value}
              onClick={() => handleAnswer(option.value)}
              className={cn(
                'w-full p-4 text-left rounded-lg border transition-colors',
                answers[questionId] === option.value
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              )}
            >
              {option.label}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        <Button onClick={handleNext} disabled={!canProceed || submitMutation.isPending}>
          {submitMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : isLastQuestion ? (
            'Submit'
          ) : (
            <>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
