/**
 * Comprehensive Assessment Wizard
 * Guides users through GAD-7, PHQ-9, PSS-10, and optionally Worry Pathway
 */

import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, ArrowRight, CheckCircle, Brain, Heart, Zap,
  Target, AlertTriangle, Lightbulb, ClipboardList, BookOpen, GitMerge
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'
import {
  getGAD7Severity, getPHQ9Severity, getPSS10Severity,
  generateComprehensiveTreatments
} from '@/data/standardAssessmentTreatments'
import {
  PATHWAY_INFO, PATHWAY_EDUCATION, calculatePathwayResult, getShuffledQuestions,
  generateDynamicTreatmentProtocols, generateTreatmentSummary,
  WorryPathwayQuestion, PathwayResult, TreatmentProtocol as WorryTreatmentProtocol
} from '@/data/worryPathwayAssessment'

type WizardPhase = 'intro' | 'gad7' | 'phq9' | 'pss10' | 'standard-results' | 
  'worry-pathway-intro' | 'worry-pathway-education' | 'worry-pathway-assessment' | 'final-results'

interface AssessmentScore {
  score: number
  severity: string
  answers: number[]
}

const GAD7_QUESTIONS = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen'
]

const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself or that you are a failure',
  'Trouble concentrating on things',
  'Moving or speaking slowly, or being fidgety or restless',
  'Thoughts that you would be better off dead or of hurting yourself'
]

const PSS10_QUESTIONS = [
  'How often have you been upset because of something unexpected?',
  'How often have you felt unable to control important things in your life?',
  'How often have you felt nervous and stressed?',
  'How often have you felt confident about handling personal problems?',
  'How often have you felt things were going your way?',
  'How often could you not cope with all the things you had to do?',
  'How often have you been able to control irritations in your life?',
  'How often have you felt on top of things?',
  'How often have you been angered by things outside your control?',
  'How often have you felt difficulties piling up so high you could not overcome them?'
]

const PSS10_REVERSE_SCORED = [3, 4, 6, 7]

const STANDARD_OPTIONS = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' }
]

const PSS_OPTIONS = [
  { value: 0, label: 'Never' },
  { value: 1, label: 'Almost Never' },
  { value: 2, label: 'Sometimes' },
  { value: 3, label: 'Fairly Often' },
  { value: 4, label: 'Very Often' }
]

const WORRY_OPTIONS = [
  { value: 0, label: 'Never' },
  { value: 1, label: 'Sometimes' },
  { value: 2, label: 'Often' },
  { value: 3, label: 'Always' }
]

export default function ComprehensiveAssessmentPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const [phase, setPhase] = useState<WizardPhase>('intro')
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  
  const [gad7Result, setGad7Result] = useState<AssessmentScore | null>(null)
  const [phq9Result, setPhq9Result] = useState<AssessmentScore | null>(null)
  const [pss10Result, setPss10Result] = useState<AssessmentScore | null>(null)
  const [worryPathwayResult, setWorryPathwayResult] = useState<PathwayResult | null>(null)
  
  // Store record IDs for comprehensive session
  const [gad7RecordId, setGad7RecordId] = useState<string | null>(null)
  const [phq9RecordId, setPhq9RecordId] = useState<string | null>(null)
  const [pss10RecordId, setPss10RecordId] = useState<string | null>(null)
  const [worryRecordId, setWorryRecordId] = useState<string | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_comprehensiveSessionId, setComprehensiveSessionId] = useState<string | null>(null)
  
  const [worryQuestions, setWorryQuestions] = useState<WorryPathwayQuestion[]>([])
  const [worryAnswers, setWorryAnswers] = useState<Record<string, number>>({})
  const [expandedEducation, setExpandedEducation] = useState<string | null>('introduction')
  
  const [startTime, setStartTime] = useState<number>(Date.now())

  const needsWorryPathway = gad7Result && gad7Result.score >= 10

  const saveAssessmentMutation = useMutation({
    mutationFn: async (data: { type: string; answers: number[]; score: number }) => {
      console.log(`Saving ${data.type} assessment...`, data)
      const response = await api.post(`/assessments/${data.type}/submit/`, { answers: data.answers })
      console.log(`${data.type} saved successfully:`, response.data)
      return { ...response.data, assessmentType: data.type }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assessmentHistory'] })
      // Store the record ID for comprehensive session
      const recordId = data.data?.id
      if (recordId) {
        if (variables.type === 'GAD7') setGad7RecordId(recordId)
        else if (variables.type === 'PHQ9') setPhq9RecordId(recordId)
        else if (variables.type === 'PSS10') setPss10RecordId(recordId)
      }
      toast({
        title: 'Assessment Saved',
        description: `${variables.type} assessment has been saved successfully.`,
      })
    },
    onError: (error: Error, variables) => {
      console.error(`Failed to save ${variables.type} assessment:`, error)
      toast({
        title: 'Save Failed',
        description: `Failed to save ${variables.type} assessment. Please try again.`,
        variant: 'destructive',
      })
    }
  })

  const saveWorryPathwayMutation = useMutation({
    mutationFn: async (data: { answers: number[]; pathway: string; cortexScore: number; amygdalaScore: number; duration: number }) => {
      const response = await api.post('/assessments/worry-pathway/submit/', {
        answers: data.answers,
        pathway: data.pathway,
        cortex_score: data.cortexScore,
        amygdala_score: data.amygdalaScore,
        duration_seconds: data.duration
      })
      return response.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['assessmentHistory'] })
      queryClient.invalidateQueries({ queryKey: ['worryPathwayLatest'] })
      // Store the record ID
      if (data.data?.id) {
        setWorryRecordId(data.data.id)
      }
    }
  })

  // Save comprehensive session
  const saveComprehensiveSessionMutation = useMutation({
    mutationFn: async (sessionData: {
      gad7_record_id: string | null
      phq9_record_id: string | null
      pss10_record_id: string | null
      worry_pathway_record_id: string | null
      overall_status: string
      primary_concern: string | null
      risk_level: string
      treatment_summary: string
      treatment_protocols: object[]
      recommendations: string[]
      worry_pathway_type: string | null
      worry_cortex_score: number | null
      worry_amygdala_score: number | null
      worry_summary: string
      professional_help_recommended: boolean
      duration_seconds: number
    }) => {
      const response = await api.post('/assessments/comprehensive-sessions/', sessionData)
      return response.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['comprehensiveSessions'] })
      queryClient.invalidateQueries({ queryKey: ['assessmentHistory'] })
      if (data.data?.id) {
        setComprehensiveSessionId(data.data.id)
      }
      toast({
        title: 'Comprehensive Assessment Saved',
        description: 'Your comprehensive assessment results have been saved for future reference.',
      })
    },
    onError: (error: Error) => {
      console.error('Failed to save comprehensive session:', error)
    }
  })

  const getCurrentQuestions = () => {
    switch (phase) {
      case 'gad7': return GAD7_QUESTIONS
      case 'phq9': return PHQ9_QUESTIONS
      case 'pss10': return PSS10_QUESTIONS
      default: return []
    }
  }

  const getCurrentOptions = () => {
    return phase === 'pss10' ? PSS_OPTIONS : STANDARD_OPTIONS
  }

  const calculateScore = (answers: number[], type: 'gad7' | 'phq9' | 'pss10') => {
    if (type === 'pss10') {
      return answers.reduce((sum, val, idx) => {
        const isReverse = PSS10_REVERSE_SCORED.includes(idx)
        return sum + (isReverse ? (4 - val) : val)
      }, 0)
    }
    return answers.reduce((sum, val) => sum + val, 0)
  }

  const handleAnswer = (value: number) => {
    const newAnswers = [...answers]
    newAnswers[currentQuestion] = value
    setAnswers(newAnswers)

    const questions = getCurrentQuestions()
    if (currentQuestion < questions.length - 1) {
      setTimeout(() => setCurrentQuestion(prev => prev + 1), 200)
    }
  }

  const handleWorryAnswer = (value: number) => {
    const question = worryQuestions[currentQuestion]
    setWorryAnswers(prev => ({ ...prev, [question.id]: value }))
    
    if (currentQuestion < worryQuestions.length - 1) {
      setTimeout(() => setCurrentQuestion(prev => prev + 1), 200)
    }
  }

  const completeCurrentAssessment = () => {
    const questions = getCurrentQuestions()
    if (answers.length < questions.length || answers.some(a => a === undefined)) {
      toast({ variant: 'destructive', title: 'Please answer all questions' })
      return
    }

    if (phase === 'gad7') {
      const score = calculateScore(answers, 'gad7')
      const severity = getGAD7Severity(score)
      setGad7Result({ score, severity, answers: [...answers] })
      saveAssessmentMutation.mutate({ type: 'GAD7', answers, score })
      setAnswers([])
      setCurrentQuestion(0)
      setPhase('phq9')
    } else if (phase === 'phq9') {
      const score = calculateScore(answers, 'phq9')
      const severity = getPHQ9Severity(score)
      setPhq9Result({ score, severity, answers: [...answers] })
      saveAssessmentMutation.mutate({ type: 'PHQ9', answers, score })
      setAnswers([])
      setCurrentQuestion(0)
      setPhase('pss10')
    } else if (phase === 'pss10') {
      const score = calculateScore(answers, 'pss10')
      const severity = getPSS10Severity(score)
      setPss10Result({ score, severity, answers: [...answers] })
      saveAssessmentMutation.mutate({ type: 'PSS10', answers, score })
      setAnswers([])
      setCurrentQuestion(0)
      setPhase('standard-results')
    }
  }

  const startWorryPathway = () => {
    setWorryQuestions(getShuffledQuestions())
    setWorryAnswers({})
    setCurrentQuestion(0)
    setStartTime(Date.now())
    setPhase('worry-pathway-assessment')
  }

  const completeWorryPathway = () => {
    if (Object.keys(worryAnswers).length < worryQuestions.length) {
      toast({ variant: 'destructive', title: 'Please answer all questions' })
      return
    }

    const result = calculatePathwayResult(worryAnswers)
    setWorryPathwayResult(result)
    
    const duration = Math.round((Date.now() - startTime) / 1000)
    const answerValues = Object.values(worryAnswers)
    
    saveWorryPathwayMutation.mutate({
      answers: answerValues,
      pathway: result.pathway,
      cortexScore: result.cortexScore,
      amygdalaScore: result.amygdalaScore,
      duration
    })

    setPhase('final-results')
  }

  const skipWorryPathway = () => {
    setPhase('final-results')
  }

  const getTotalProgress = () => {
    const phases: WizardPhase[] = ['intro', 'gad7', 'phq9', 'pss10', 'standard-results']
    if (needsWorryPathway) {
      phases.push('worry-pathway-intro', 'worry-pathway-education', 'worry-pathway-assessment', 'final-results')
    } else {
      phases.push('final-results')
    }
    const currentIndex = phases.indexOf(phase)
    return Math.round((currentIndex / (phases.length - 1)) * 100)
  }

  const renderIntro = () => (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-blue-100">
              <ClipboardList className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2">Comprehensive Mental Health Assessment</h2>
              <p className="text-muted-foreground">
                This guided assessment will evaluate your anxiety, depression, and stress levels 
                using clinically validated tools. Based on your results, you may be guided through 
                additional assessments for a complete picture of your mental health.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-orange-100">
                <Zap className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <CardTitle className="text-base">GAD-7</CardTitle>
                <CardDescription>Anxiety Assessment</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">7 questions about anxiety symptoms over the past 2 weeks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-100">
                <Heart className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-base">PHQ-9</CardTitle>
                <CardDescription>Depression Assessment</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">9 questions about depression symptoms over the past 2 weeks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-green-100">
                <Target className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <CardTitle className="text-base">PSS-10</CardTitle>
                <CardDescription>Stress Assessment</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-muted-foreground">10 questions about perceived stress over the past month</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Brain className="h-6 w-6 text-purple-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-purple-800">Adaptive Assessment</h3>
              <p className="text-sm text-purple-700">
                If your anxiety score indicates moderate to severe symptoms, you will be guided through 
                the Worry Pathway Assessment to better understand your anxiety patterns and receive 
                more targeted treatment recommendations.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <Badge variant="outline">26 Questions (Base)</Badge>
            <Badge variant="outline">15-20 Minutes</Badge>
            <Badge variant="outline">Personalized Results</Badge>
          </div>
          <p className="text-muted-foreground text-sm">
            Answer each question honestly based on your experiences. There are no right or wrong answers. 
            Your responses will be kept confidential and used to generate personalized recommendations.
          </p>
        </CardContent>
      </Card>

      <Button onClick={() => setPhase('gad7')} className="w-full" size="lg">
        Begin Assessment
        <ArrowRight className="ml-2 h-5 w-5" />
      </Button>
    </div>
  )

  const renderAssessmentPhase = () => {
    const questions = getCurrentQuestions()
    const options = getCurrentOptions()
    const currentQ = questions[currentQuestion]
    const progress = ((currentQuestion + 1) / questions.length) * 100

    const phaseLabels: Record<string, { title: string; icon: React.ReactNode; color: string }> = {
      gad7: { title: 'GAD-7: Anxiety Assessment', icon: <Zap className="h-5 w-5" />, color: 'orange' },
      phq9: { title: 'PHQ-9: Depression Assessment', icon: <Heart className="h-5 w-5" />, color: 'blue' },
      pss10: { title: 'PSS-10: Stress Assessment', icon: <Target className="h-5 w-5" />, color: 'green' }
    }

    const label = phaseLabels[phase]

    return (
      <div className="space-y-6">
        <Card className={`bg-${label.color}-50 border-${label.color}-200`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-lg bg-${label.color}-100`}>
                  {label.icon}
                </div>
                <CardTitle>{label.title}</CardTitle>
              </div>
              <Badge variant="outline">
                {currentQuestion + 1} of {questions.length}
              </Badge>
            </div>
            <Progress value={progress} className="mt-2" />
          </CardHeader>
        </Card>

        {phase === 'gad7' || phase === 'phq9' ? (
          <p className="text-sm text-muted-foreground text-center">
            Over the <strong>last 2 weeks</strong>, how often have you been bothered by the following?
          </p>
        ) : (
          <p className="text-sm text-muted-foreground text-center">
            In the <strong>last month</strong>, how often have you experienced the following?
          </p>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{currentQ}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {options.map(option => (
                <Button
                  key={option.value}
                  variant={answers[currentQuestion] === option.value ? 'default' : 'outline'}
                  className="h-auto py-3"
                  onClick={() => handleAnswer(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
          </Button>

          {currentQuestion === questions.length - 1 ? (
            <Button onClick={completeCurrentAssessment} disabled={answers[currentQuestion] === undefined}>
              Complete {phase.toUpperCase()} <CheckCircle className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              disabled={answers[currentQuestion] === undefined}
            >
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  const renderStandardResults = () => {
    // Treatment result is generated in final results page
    return (
      <div className="space-y-6">
        <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              Standard Assessment Complete
            </CardTitle>
            <CardDescription>
              Here are your results for GAD-7, PHQ-9, and PSS-10
            </CardDescription>
          </CardHeader>
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className={cn(
            "border-2",
            gad7Result?.severity === 'minimal' ? 'border-green-200' :
            gad7Result?.severity === 'mild' ? 'border-yellow-200' :
            gad7Result?.severity === 'moderate' ? 'border-orange-200' : 'border-red-200'
          )}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-base">GAD-7 (Anxiety)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{gad7Result?.score}/21</div>
              <Badge className={cn(
                "mt-2",
                gad7Result?.severity === 'minimal' ? 'bg-green-100 text-green-800' :
                gad7Result?.severity === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                gad7Result?.severity === 'moderate' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
              )}>
                {gad7Result?.severity} anxiety
              </Badge>
            </CardContent>
          </Card>

          <Card className={cn(
            "border-2",
            phq9Result?.severity === 'minimal' ? 'border-green-200' :
            phq9Result?.severity === 'mild' ? 'border-yellow-200' :
            phq9Result?.severity === 'moderate' ? 'border-orange-200' : 'border-red-200'
          )}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-base">PHQ-9 (Depression)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{phq9Result?.score}/27</div>
              <Badge className={cn(
                "mt-2",
                phq9Result?.severity === 'minimal' ? 'bg-green-100 text-green-800' :
                phq9Result?.severity === 'mild' ? 'bg-yellow-100 text-yellow-800' :
                phq9Result?.severity === 'moderate' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
              )}>
                {phq9Result?.severity} depression
              </Badge>
            </CardContent>
          </Card>

          <Card className={cn(
            "border-2",
            pss10Result?.severity === 'minimal' ? 'border-green-200' :
            pss10Result?.severity === 'moderate' ? 'border-orange-200' : 'border-red-200'
          )}>
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2">
                <Target className="h-5 w-5 text-green-600" />
                <CardTitle className="text-base">PSS-10 (Stress)</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{pss10Result?.score}/40</div>
              <Badge className={cn(
                "mt-2",
                pss10Result?.severity === 'minimal' ? 'bg-green-100 text-green-800' :
                pss10Result?.severity === 'moderate' ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800'
              )}>
                {pss10Result?.severity} stress
              </Badge>
            </CardContent>
          </Card>
        </div>

        {needsWorryPathway ? (
          <Card className="bg-purple-50 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-6 w-6 text-purple-600" />
                Additional Assessment Recommended
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-800 mb-4">
                Based on your GAD-7 score of <strong>{gad7Result?.score}</strong> (moderate to severe anxiety), 
                we recommend completing the <strong>Worry Pathway Assessment</strong> to better understand 
                your anxiety patterns and provide more targeted treatment recommendations.
              </p>
              <p className="text-sm text-purple-700 mb-4">
                This assessment will help identify whether your anxiety originates primarily from 
                cognitive (thought-based) or somatic (body-based) pathways, allowing for more 
                personalized intervention strategies.
              </p>
              <div className="flex gap-3">
                <Button onClick={() => setPhase('worry-pathway-intro')} className="flex-1">
                  <Brain className="mr-2 h-4 w-4" />
                  Continue to Worry Pathway Assessment
                </Button>
                <Button variant="outline" onClick={skipWorryPathway}>
                  Skip and View Results
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card className="bg-green-50 border-green-200">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-6 w-6 text-green-600 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold text-green-800">Assessment Complete</h3>
                    <p className="text-sm text-green-700">
                      Your anxiety levels do not require the additional Worry Pathway Assessment. 
                      Click below to view your comprehensive results and personalized treatment plan.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Button onClick={() => setPhase('final-results')} className="w-full" size="lg">
              View Comprehensive Results & Treatment Plan
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    )
  }

  const renderWorryPathwayIntro = () => (
    <div className="space-y-6">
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
              <h2 className="text-xl font-semibold mb-2">Worry Pathway Assessment</h2>
              <p className="text-muted-foreground">
                Based on the neuroscience research by Dr. Catherine Pittman, anxiety can originate from 
                two different brain pathways: the <strong>Cortex</strong> (thinking/worry) or the 
                <strong> Amygdala</strong> (emotional/physical response). Understanding your primary 
                pathway helps choose the most effective treatment strategies.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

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
                <span>Rumination and overthinking</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                <span>What-if scenarios</span>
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
                <CardDescription>Body-based anxiety</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                <span>Anxiety starts in the body</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                <span>Physical symptoms first</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                <span>Fight-or-flight response</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
            <Badge variant="outline">20 Questions</Badge>
            <Badge variant="outline">5-10 Minutes</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => setPhase('worry-pathway-education')} className="flex-1">
          <BookOpen className="mr-2 h-4 w-4" />
          Learn More First
        </Button>
        <Button onClick={startWorryPathway} className="flex-1">
          Start Assessment
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )

  const renderWorryPathwayEducation = () => (
    <div className="space-y-4">
      {Object.entries(PATHWAY_EDUCATION).map(([key, edu]) => (
        <Card key={key} className="cursor-pointer" onClick={() => setExpandedEducation(expandedEducation === key ? null : key)}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {edu.title}
              </CardTitle>
              {expandedEducation === key ? '▲' : '▼'}
            </div>
          </CardHeader>
          {expandedEducation === key && (
            <CardContent className="pt-0">
              <div className="prose prose-sm max-w-none">
                {edu.content.split('\n\n').map((p, i) => (
                  <p key={i} className="text-muted-foreground mb-3 whitespace-pre-line">{p}</p>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      ))}

      <div className="flex gap-4">
        <Button variant="outline" onClick={() => setPhase('worry-pathway-intro')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={startWorryPathway} className="flex-1">
          Start Assessment <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  )

  const renderWorryPathwayAssessment = () => {
    const question = worryQuestions[currentQuestion]
    const progress = ((currentQuestion + 1) / worryQuestions.length) * 100

    if (!question) return null

    return (
      <div className="space-y-6">
        <Card className="bg-purple-50 border-purple-200">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-purple-600" />
                <CardTitle>Worry Pathway Assessment</CardTitle>
              </div>
              <Badge variant="outline">
                {currentQuestion + 1} of {worryQuestions.length}
              </Badge>
            </div>
            <Progress value={progress} className="mt-2" />
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <Badge variant="secondary" className="w-fit mb-2">{question.category}</Badge>
            <CardTitle className="text-lg">{question.text}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {WORRY_OPTIONS.map(option => (
                <Button
                  key={option.value}
                  variant={worryAnswers[question.id] === option.value ? 'default' : 'outline'}
                  className="h-auto py-3"
                  onClick={() => handleWorryAnswer(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
          >
            <ArrowLeft className="mr-2 h-4 w-4" /> Previous
          </Button>

          {currentQuestion === worryQuestions.length - 1 ? (
            <Button onClick={completeWorryPathway} disabled={worryAnswers[question.id] === undefined}>
              Complete Assessment <CheckCircle className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              onClick={() => setCurrentQuestion(prev => prev + 1)}
              disabled={worryAnswers[question.id] === undefined}
            >
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    )
  }

  // Track if comprehensive session has been saved
  const sessionSavedRef = useRef(false)

  // Save comprehensive session when entering final-results phase
  useEffect(() => {
    if (phase === 'final-results' && !sessionSavedRef.current && gad7Result && phq9Result && pss10Result) {
      sessionSavedRef.current = true
      
      const standardTreatment = generateComprehensiveTreatments(
        gad7Result.score,
        phq9Result.score,
        pss10Result.score
      )
      
      // Determine overall status and risk level
      const maxSeverity = Math.max(
        gad7Result.severity === 'minimal' ? 0 : gad7Result.severity === 'mild' ? 1 : gad7Result.severity === 'moderate' ? 2 : 3,
        phq9Result.severity === 'minimal' ? 0 : phq9Result.severity === 'mild' ? 1 : phq9Result.severity === 'moderate' ? 2 : phq9Result.severity === 'moderately severe' ? 3 : 4,
        pss10Result.severity === 'low' ? 0 : pss10Result.severity === 'moderate' ? 1 : 2
      )
      
      let overallStatus = 'healthy'
      if (maxSeverity >= 3) overallStatus = 'severe'
      else if (maxSeverity === 2) overallStatus = 'moderate'
      else if (maxSeverity === 1) overallStatus = 'mild'
      
      let riskLevel = 'low'
      if (maxSeverity >= 3) riskLevel = 'high'
      else if (maxSeverity === 2) riskLevel = 'medium'
      
      // Determine primary concern
      let primaryConcern: string | null = null
      const anxietyLevel = gad7Result.score
      const depressionLevel = phq9Result.score
      const stressLevel = pss10Result.score
      if (depressionLevel >= anxietyLevel && depressionLevel >= stressLevel && depressionLevel > 4) {
        primaryConcern = 'Depression'
      } else if (anxietyLevel >= stressLevel && anxietyLevel > 4) {
        primaryConcern = 'Anxiety'
      } else if (stressLevel > 13) {
        primaryConcern = 'Stress'
      }
      
      // Prepare worry pathway data
      let worrySummaryText = ''
      if (worryPathwayResult) {
        const cortexPct = Math.round((worryPathwayResult.cortexScore / 30) * 100)
        const amygdalaPct = Math.round((worryPathwayResult.amygdalaScore / 30) * 100)
        worrySummaryText = generateTreatmentSummary(
          worryPathwayResult.pathway,
          cortexPct,
          amygdalaPct
        )
      }
      
      // Save the comprehensive session
      saveComprehensiveSessionMutation.mutate({
        gad7_record_id: gad7RecordId,
        phq9_record_id: phq9RecordId,
        pss10_record_id: pss10RecordId,
        worry_pathway_record_id: worryRecordId,
        overall_status: overallStatus,
        primary_concern: primaryConcern,
        risk_level: riskLevel,
        treatment_summary: standardTreatment.summary,
        treatment_protocols: standardTreatment.protocols.slice(0, 5).map(p => ({
          id: p.id,
          name: p.name,
          description: p.description,
          targetCategories: p.targetCategories,
          priority: p.priority
        })),
        recommendations: standardTreatment.protocols.slice(0, 3).map(p => p.name),
        worry_pathway_type: worryPathwayResult?.pathway || null,
        worry_cortex_score: worryPathwayResult?.cortexScore || null,
        worry_amygdala_score: worryPathwayResult?.amygdalaScore || null,
        worry_summary: worrySummaryText,
        professional_help_recommended: standardTreatment.professionalHelpRecommended,
        duration_seconds: Math.round((Date.now() - startTime) / 1000)
      })
    }
  }, [phase, gad7Result, phq9Result, pss10Result, worryPathwayResult, gad7RecordId, phq9RecordId, pss10RecordId, worryRecordId, startTime, saveComprehensiveSessionMutation])

  const renderFinalResults = () => {
    const standardTreatment = generateComprehensiveTreatments(
      gad7Result?.score || 0,
      phq9Result?.score || 0,
      pss10Result?.score || 0
    )

    let worryProtocols: WorryTreatmentProtocol[] = []
    let worrySummary = ''
    
    if (worryPathwayResult) {
      const cortexPct = Math.round((worryPathwayResult.cortexScore / 30) * 100)
      const amygdalaPct = Math.round((worryPathwayResult.amygdalaScore / 30) * 100)
      worryProtocols = generateDynamicTreatmentProtocols(
        worryPathwayResult.pathway,
        worryPathwayResult.cortexScore,
        worryPathwayResult.amygdalaScore
      )
      worrySummary = generateTreatmentSummary(
        worryPathwayResult.pathway,
        cortexPct,
        amygdalaPct
      )
    }

    const PathwayIcon = worryPathwayResult ? 
      (worryPathwayResult.pathway === 'cortex' ? Brain : 
       worryPathwayResult.pathway === 'amygdala' ? Zap : GitMerge) : null

    return (
      <div className="space-y-6">
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-600" />
              Comprehensive Assessment Complete
            </CardTitle>
            <CardDescription>
              Your personalized mental health profile and treatment recommendations
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Score Summary */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className={cn("border-2", gad7Result?.severity === 'minimal' ? 'border-green-200' : gad7Result?.severity === 'mild' ? 'border-yellow-200' : 'border-orange-200')}>
            <CardContent className="pt-6 text-center">
              <Zap className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{gad7Result?.score}/21</div>
              <div className="text-sm text-muted-foreground">GAD-7 Anxiety</div>
              <Badge className="mt-2">{gad7Result?.severity}</Badge>
            </CardContent>
          </Card>
          <Card className={cn("border-2", phq9Result?.severity === 'minimal' ? 'border-green-200' : phq9Result?.severity === 'mild' ? 'border-yellow-200' : 'border-orange-200')}>
            <CardContent className="pt-6 text-center">
              <Heart className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{phq9Result?.score}/27</div>
              <div className="text-sm text-muted-foreground">PHQ-9 Depression</div>
              <Badge className="mt-2">{phq9Result?.severity}</Badge>
            </CardContent>
          </Card>
          <Card className={cn("border-2", pss10Result?.severity === 'minimal' ? 'border-green-200' : pss10Result?.severity === 'moderate' ? 'border-yellow-200' : 'border-orange-200')}>
            <CardContent className="pt-6 text-center">
              <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{pss10Result?.score}/40</div>
              <div className="text-sm text-muted-foreground">PSS-10 Stress</div>
              <Badge className="mt-2">{pss10Result?.severity}</Badge>
            </CardContent>
          </Card>
        </div>

        {/* Worry Pathway Results */}
        {worryPathwayResult && (
          <Card className="border-2 border-purple-200">
            <CardHeader className="bg-purple-50">
              <CardTitle className="flex items-center gap-2">
                {PathwayIcon && <PathwayIcon className="h-5 w-5 text-purple-600" />}
                Worry Pathway: {PATHWAY_INFO[worryPathwayResult.pathway].name}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Cortex (Cognitive)</span>
                    <span>{Math.round((worryPathwayResult.cortexScore / 30) * 100)}%</span>
                  </div>
                  <Progress value={(worryPathwayResult.cortexScore / 30) * 100} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Amygdala (Somatic)</span>
                    <span>{Math.round((worryPathwayResult.amygdalaScore / 30) * 100)}%</span>
                  </div>
                  <Progress value={(worryPathwayResult.amygdalaScore / 30) * 100} className="h-2" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{worryPathwayResult.description}</p>
            </CardContent>
          </Card>
        )}

        {/* Treatment Summary */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-blue-600" />
              Personalized Treatment Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-blue-800 mb-4">{standardTreatment.summary}</p>
            {worryPathwayResult && worrySummary && (
              <p className="text-purple-800 mt-2">{worrySummary}</p>
            )}
            {standardTreatment.professionalHelpRecommended && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                  <p className="text-sm text-yellow-800">
                    Based on your assessment results, we recommend consulting with a mental health 
                    professional for comprehensive support and guidance.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Treatment Protocols */}
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-green-50">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              Recommended Treatment Protocols
            </CardTitle>
            <CardDescription>
              Evidence-based interventions selected based on your assessment results
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {standardTreatment.protocols.slice(0, 5).map((protocol) => (
                <div key={protocol.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold">{protocol.name}</h4>
                    <div className="flex gap-1">
                      {protocol.targetCategories.map(cat => (
                        <Badge key={cat} variant="outline" className="text-xs">
                          {cat}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{protocol.description}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>Duration: {protocol.duration}</span>
                    <span>Effectiveness: {protocol.effectiveness}</span>
                  </div>
                </div>
              ))}
            </div>

            {worryProtocols.length > 0 && (
              <>
                <h4 className="font-semibold mt-6 mb-4 flex items-center gap-2">
                  <Brain className="h-4 w-4 text-purple-600" />
                  Worry Pathway Specific Protocols
                </h4>
                <div className="space-y-4">
                  {worryProtocols.slice(0, 3).map((protocol, idx) => (
                    <div key={idx} className="border border-purple-200 rounded-lg p-4 bg-purple-50/50">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold text-purple-800">{protocol.name}</h4>
                        <Badge variant="outline" className={
                          protocol.targetPathway === 'cortex' ? 'bg-purple-100 text-purple-700' :
                          protocol.targetPathway === 'amygdala' ? 'bg-orange-100 text-orange-700' :
                          'bg-blue-100 text-blue-700'
                        }>
                          {protocol.targetPathway}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{protocol.description}</p>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>Duration: {protocol.duration}</span>
                        <span>Effectiveness: {protocol.effectiveness}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link to="/assessments/results" className="flex-1">
            <Button variant="outline" className="w-full">
              View Detailed History
            </Button>
          </Link>
          <Link to="/interventions/my-plan" className="flex-1">
            <Button className="w-full">
              Go to My Treatment Plan
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    )
  }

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
          <ClipboardList className="h-7 w-7 text-primary" />
          Comprehensive Assessment
        </h1>
        <p className="text-muted-foreground">
          Complete mental health evaluation with personalized treatment recommendations
        </p>
      </div>

      {/* Progress Bar */}
      {phase !== 'intro' && (
        <div className="mb-6">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span>Overall Progress</span>
            <span>{getTotalProgress()}%</span>
          </div>
          <Progress value={getTotalProgress()} />
        </div>
      )}

      {/* Content */}
      {phase === 'intro' && renderIntro()}
      {(phase === 'gad7' || phase === 'phq9' || phase === 'pss10') && renderAssessmentPhase()}
      {phase === 'standard-results' && renderStandardResults()}
      {phase === 'worry-pathway-intro' && renderWorryPathwayIntro()}
      {phase === 'worry-pathway-education' && renderWorryPathwayEducation()}
      {phase === 'worry-pathway-assessment' && renderWorryPathwayAssessment()}
      {phase === 'final-results' && renderFinalResults()}
    </div>
  )
}
