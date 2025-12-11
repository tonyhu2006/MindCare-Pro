import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Brain, Clock, Play, Star, ArrowLeft, Pause, RotateCcw, CheckCircle, Target, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { cn } from '@/lib/utils'

type ViewType = 'main' | 'category' | 'exercise'

interface Intervention {
  id: string
  name: string
  description: string
  category: string
  duration_minutes: number
  difficulty_level: string
  rating: number
  instructions?: string[]
  benefits?: string[]
  // Tags for recommendation matching
  targetSymptoms?: string[]  // anxiety, depression, stress, panic, rumination, avoidance, low_motivation
  effectiveness?: Record<string, number>  // effectiveness score for each condition
}

// Assessment result interface (used for type reference in queries)
// interface AssessmentResult {
//   type: 'gad7' | 'phq9' | 'pss10'
//   score: number
//   severity: string
//   date: string
// }

// Built-in exercises for when API data is not available
const builtInExercises: Record<string, Intervention[]> = {
  breathing: [
    { id: 'breathing-1', name: '4-7-8 Breathing', description: 'A calming breathing technique to reduce anxiety', category: 'breathing', duration_minutes: 3, difficulty_level: 'beginner', rating: 4.8, instructions: ['Breathe in through your nose for 4 seconds', 'Hold your breath for 7 seconds', 'Exhale slowly through your mouth for 8 seconds', 'Repeat 4 times'], benefits: ['Reduces anxiety', 'Promotes relaxation', 'Helps with sleep'] },
    { id: 'breathing-2', name: 'Box Breathing', description: 'Square breathing for focus and calm', category: 'breathing', duration_minutes: 4, difficulty_level: 'beginner', rating: 4.7, instructions: ['Breathe in for 4 seconds', 'Hold for 4 seconds', 'Breathe out for 4 seconds', 'Hold for 4 seconds', 'Repeat 4-6 times'], benefits: ['Improves focus', 'Reduces stress', 'Calms the nervous system'] },
    { id: 'breathing-3', name: 'Diaphragmatic Breathing', description: 'Deep belly breathing for relaxation', category: 'breathing', duration_minutes: 5, difficulty_level: 'beginner', rating: 4.6, instructions: ['Place one hand on chest, one on belly', 'Breathe in slowly through nose, belly rises', 'Exhale slowly through mouth', 'Focus on belly movement, not chest'], benefits: ['Activates relaxation response', 'Lowers heart rate', 'Reduces muscle tension'] },
  ],
  meditation: [
    { id: 'meditation-1', name: 'Body Scan Meditation', description: 'Progressive relaxation through body awareness', category: 'meditation', duration_minutes: 10, difficulty_level: 'beginner', rating: 4.9, instructions: ['Lie down or sit comfortably', 'Close your eyes and take deep breaths', 'Focus attention on your toes', 'Slowly move attention up through your body', 'Notice sensations without judgment', 'End at the top of your head'], benefits: ['Releases physical tension', 'Increases body awareness', 'Promotes deep relaxation'] },
    { id: 'meditation-2', name: 'Loving-Kindness Meditation', description: 'Cultivate compassion for yourself and others', category: 'meditation', duration_minutes: 8, difficulty_level: 'intermediate', rating: 4.7, instructions: ['Sit comfortably and close eyes', 'Think of someone you love', 'Silently repeat: May you be happy, may you be healthy', 'Extend this to yourself', 'Then to neutral people, then all beings'], benefits: ['Increases positive emotions', 'Reduces self-criticism', 'Improves relationships'] },
    { id: 'meditation-3', name: 'Mindful Breathing', description: 'Simple focus on the breath', category: 'meditation', duration_minutes: 5, difficulty_level: 'beginner', rating: 4.8, instructions: ['Sit in a comfortable position', 'Close your eyes gently', 'Focus on your natural breath', 'When mind wanders, gently return to breath', 'Continue for 5 minutes'], benefits: ['Improves concentration', 'Reduces racing thoughts', 'Creates mental clarity'] },
  ],
  grounding: [
    { id: 'grounding-1', name: '5-4-3-2-1 Technique', description: 'Use your senses to ground yourself in the present', category: 'grounding', duration_minutes: 3, difficulty_level: 'beginner', rating: 4.9, instructions: ['Name 5 things you can SEE', 'Name 4 things you can TOUCH', 'Name 3 things you can HEAR', 'Name 2 things you can SMELL', 'Name 1 thing you can TASTE'], benefits: ['Stops panic attacks', 'Reduces dissociation', 'Brings you to present moment'] },
    { id: 'grounding-2', name: 'Grounding Through Touch', description: 'Physical sensations to anchor yourself', category: 'grounding', duration_minutes: 2, difficulty_level: 'beginner', rating: 4.6, instructions: ['Hold an ice cube in your hand', 'Or run cold water over your wrists', 'Focus entirely on the sensation', 'Notice temperature, texture, feeling'], benefits: ['Quick anxiety relief', 'Interrupts negative thought spirals', 'Easy to do anywhere'] },
    { id: 'grounding-3', name: 'Mindful Walking', description: 'Walking meditation for grounding', category: 'grounding', duration_minutes: 10, difficulty_level: 'beginner', rating: 4.5, instructions: ['Walk slowly and deliberately', 'Feel each foot touch the ground', 'Notice heel, then ball, then toes', 'Coordinate with slow breathing', 'Stay present with each step'], benefits: ['Combines movement and mindfulness', 'Reduces rumination', 'Connects you to your body'] },
  ],
  cbt: [
    // Core CBT Techniques
    { 
      id: 'cbt-1', 
      name: 'ABC Thought Record', 
      description: 'The gold-standard CBT technique: Identify Activating events, Beliefs, and Consequences', 
      category: 'cbt', 
      duration_minutes: 15, 
      difficulty_level: 'intermediate', 
      rating: 4.9, 
      instructions: [
        'A - Activating Event: Describe the situation that triggered your emotion (Who, What, When, Where)',
        'B - Beliefs: Write your automatic thoughts about this event. What went through your mind?',
        'C - Consequences: Rate your emotions (anxiety, sadness, anger) from 0-100%',
        'D - Dispute: Challenge your beliefs. What evidence supports this thought? What evidence contradicts it?',
        'E - Effect: Create a balanced, realistic thought. Re-rate your emotions now.',
        'Reflect: What cognitive distortion might be present? (All-or-nothing, catastrophizing, mind-reading, etc.)'
      ], 
      benefits: ['Evidence-based core CBT technique', 'Identifies cognitive distortions', 'Builds metacognitive awareness', 'Reduces emotional intensity by 30-50%'] 
    },
    { 
      id: 'cbt-2', 
      name: 'Cognitive Restructuring', 
      description: 'Identify and replace 10 common cognitive distortions with balanced thinking', 
      category: 'cbt', 
      duration_minutes: 12, 
      difficulty_level: 'intermediate', 
      rating: 4.8, 
      instructions: [
        'Identify your negative automatic thought',
        'Check for these distortions: 1) All-or-Nothing Thinking, 2) Catastrophizing, 3) Mind Reading',
        'Check for: 4) Fortune Telling, 5) Emotional Reasoning, 6) Should Statements',
        'Check for: 7) Labeling, 8) Personalization, 9) Mental Filter, 10) Discounting Positives',
        'Ask: "What would I tell a friend who had this thought?"',
        'Create a balanced alternative thought that acknowledges reality',
        'Practice the new thought and notice how your feelings shift'
      ], 
      benefits: ['Targets specific thinking errors', 'Develops cognitive flexibility', 'Reduces anxiety and depression symptoms', 'Builds self-compassion'] 
    },
    { 
      id: 'cbt-3', 
      name: 'Behavioral Experiment', 
      description: 'Test your negative predictions through real-world experiments', 
      category: 'cbt', 
      duration_minutes: 10, 
      difficulty_level: 'advanced', 
      rating: 4.8, 
      instructions: [
        'Identify a negative prediction (e.g., "If I speak up, everyone will judge me")',
        'Rate how strongly you believe this prediction (0-100%)',
        'Design a small experiment to test this belief',
        'Predict what you think will happen',
        'Conduct the experiment (take the action)',
        'Record what actually happened',
        'Compare prediction vs. reality. Update your belief rating.',
        'What did you learn? How can you apply this?'
      ], 
      benefits: ['Provides real evidence against negative beliefs', 'Builds confidence through action', 'Most powerful technique for anxiety', 'Creates lasting belief change'] 
    },
    { 
      id: 'cbt-4', 
      name: 'Behavioral Activation Planning', 
      description: 'Evidence-based activity scheduling to combat depression and low motivation', 
      category: 'cbt', 
      duration_minutes: 10, 
      difficulty_level: 'beginner', 
      rating: 4.7, 
      instructions: [
        'List 3 activities that give you a sense of Mastery (accomplishment)',
        'List 3 activities that give you Pleasure (enjoyment)',
        'Rate your current mood (1-10)',
        'Choose ONE small activity from your lists for today',
        'Schedule a specific time: "I will [activity] at [time] for [duration]"',
        'Do the activity even if motivation is low (action before motivation)',
        'After: Rate your mood again. Notice any change.',
        'Gradually increase activities each day'
      ], 
      benefits: ['First-line treatment for depression', 'Breaks the inactivity-depression cycle', 'Builds momentum through small wins', 'Increases positive reinforcement'] 
    },
    { 
      id: 'cbt-5', 
      name: 'Worry Decision Tree', 
      description: 'Systematic approach to managing worry: Is it solvable? Take action or let go.', 
      category: 'cbt', 
      duration_minutes: 8, 
      difficulty_level: 'beginner', 
      rating: 4.6, 
      instructions: [
        'Write down your worry clearly',
        'Ask: "Is this worry about something I can control or influence?"',
        'If YES (controllable): What is ONE small action I can take right now?',
        'Take that action or schedule it for a specific time',
        'If NO (uncontrollable): Practice acceptance. "I cannot control this."',
        'Use a letting-go technique: Visualize placing the worry on a leaf floating down a stream',
        'Redirect attention to the present moment',
        'Repeat as needed when the worry returns'
      ], 
      benefits: ['Reduces rumination', 'Distinguishes productive vs unproductive worry', 'Promotes problem-solving', 'Teaches acceptance of uncertainty'] 
    },
    { 
      id: 'cbt-6', 
      name: 'Socratic Questioning', 
      description: 'Use powerful questions to examine and challenge your thoughts like a therapist', 
      category: 'cbt', 
      duration_minutes: 10, 
      difficulty_level: 'intermediate', 
      rating: 4.7, 
      instructions: [
        'Identify a distressing thought you want to examine',
        'Ask: "What is the evidence FOR this thought?"',
        'Ask: "What is the evidence AGAINST this thought?"',
        'Ask: "Is there an alternative explanation?"',
        'Ask: "What is the WORST that could happen? Could I survive it?"',
        'Ask: "What is the BEST that could happen?"',
        'Ask: "What is MOST LIKELY to happen?"',
        'Ask: "What would I tell a close friend in this situation?"',
        'Formulate a more balanced perspective'
      ], 
      benefits: ['Core therapeutic technique', 'Develops critical thinking about thoughts', 'Reduces emotional reasoning', 'Builds self-therapy skills'] 
    },
    { 
      id: 'cbt-7', 
      name: 'Exposure Hierarchy', 
      description: 'Create a step-by-step plan to gradually face fears and build confidence', 
      category: 'cbt', 
      duration_minutes: 15, 
      difficulty_level: 'advanced', 
      rating: 4.8, 
      instructions: [
        'Identify the fear or avoided situation you want to overcome',
        'Rate your anxiety about the feared situation (0-100)',
        'Create a ladder of 8-10 steps from least scary (10-20) to most scary (90-100)',
        'Example: Fear of public speaking → 1) Think about speaking, 2) Watch others speak, 3) Speak to 1 friend...',
        'Start with the lowest step on your ladder',
        'Stay in the situation until anxiety decreases by at least 50%',
        'Repeat until that step feels manageable (anxiety < 30)',
        'Move to the next step. Celebrate each victory!',
        'Continue until you reach your goal'
      ], 
      benefits: ['Gold-standard treatment for anxiety disorders', 'Creates lasting fear reduction', 'Builds self-efficacy', 'Prevents avoidance from growing'] 
    },
    { 
      id: 'cbt-8', 
      name: 'STOPP Technique', 
      description: 'Quick 5-step technique to interrupt negative thought spirals in the moment', 
      category: 'cbt', 
      duration_minutes: 3, 
      difficulty_level: 'beginner', 
      rating: 4.6, 
      instructions: [
        'S - STOP: Pause. Do not react immediately.',
        'T - TAKE A BREATH: Take one slow, deep breath to activate your calm response',
        'O - OBSERVE: What am I thinking? What am I feeling? What am I reacting to?',
        'P - PERSPECTIVE: Is this thought a fact or an opinion? What would someone else say? Will this matter in 5 years?',
        'P - PROCEED: What is the best thing to do right now? What is most helpful for me and this situation?',
        'Take mindful action based on your values, not your emotions'
      ], 
      benefits: ['Quick intervention for emotional moments', 'Interrupts automatic reactions', 'Creates space between trigger and response', 'Easy to remember and use anywhere'] 
    },
  ],
}

const quickExercises = [
  { id: 'quick-1', name: '4-7-8 Breathing', duration: 2, icon: '🌬️', category: 'breathing' },
  { id: 'quick-2', name: '5-4-3-2-1 Grounding', duration: 3, icon: '🌳', category: 'grounding' },
  { id: 'quick-3', name: 'Body Scan', duration: 5, icon: '🧘', category: 'meditation' },
  { id: 'quick-4', name: 'STOPP Technique', duration: 3, icon: '🧠', category: 'cbt' },
]

export default function InterventionsPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [currentView, setCurrentView] = useState<ViewType>('main')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedExercise, setSelectedExercise] = useState<Intervention | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [timer, setTimer] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)

  const { data: interventions, isLoading } = useQuery({
    queryKey: ['interventions'],
    queryFn: async () => {
      const response = await api.get('/interventions/')
      return response.data.data as Intervention[]
    },
  })

  const completeMutation = useMutation({
    mutationFn: async (exerciseId: string) => {
      // Try to log completion to backend
      try {
        await api.post('/interventions/complete/', { exercise_id: exerciseId })
      } catch {
        // Silently fail if endpoint doesn't exist
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
  })

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && selectedExercise) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev >= selectedExercise.duration_minutes * 60) {
            setIsPlaying(false)
            handleComplete()
            return prev
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying, selectedExercise])

  const categories = [
    { name: 'CBT', key: 'cbt', icon: '🧠', color: 'bg-orange-100 text-orange-700' },
    { name: 'Grounding', key: 'grounding', icon: '🌳', color: 'bg-green-100 text-green-700' },
    { name: 'Breathing', key: 'breathing', icon: '🌬️', color: 'bg-blue-100 text-blue-700' },
    { name: 'Meditation', key: 'meditation', icon: '🧘', color: 'bg-purple-100 text-purple-700' },
  ]

  const handleCategoryClick = (categoryKey: string) => {
    setSelectedCategory(categoryKey)
    setCurrentView('category')
  }

  const handleExerciseClick = (exercise: Intervention) => {
    setSelectedExercise(exercise)
    setCurrentView('exercise')
    setTimer(0)
    setCurrentStep(0)
    setIsPlaying(false)
  }

  const handleComplete = () => {
    if (selectedExercise) {
      completeMutation.mutate(selectedExercise.id)
      toast({ title: 'Exercise Complete! 🎉', description: `Great job completing ${selectedExercise.name}!` })
    }
  }

  const handleBack = () => {
    if (currentView === 'exercise') {
      if (selectedCategory) {
        setCurrentView('category')
      } else {
        setCurrentView('main')
      }
      setSelectedExercise(null)
      setIsPlaying(false)
      setTimer(0)
    } else if (currentView === 'category') {
      setCurrentView('main')
      setSelectedCategory(null)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getExercisesForCategory = (categoryKey: string): Intervention[] => {
    // First try API data
    const apiExercises = interventions?.filter((i: Intervention) => i.category?.toLowerCase() === categoryKey) || []
    if (apiExercises.length > 0) return apiExercises
    // Fall back to built-in exercises
    return builtInExercises[categoryKey] || []
  }

  // Exercise View
  if (currentView === 'exercise' && selectedExercise) {
    const progress = (timer / (selectedExercise.duration_minutes * 60)) * 100
    const instructions = selectedExercise.instructions || ['Follow the exercise at your own pace', 'Focus on your breathing', 'Stay present in the moment']
    
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={handleBack} className="mb-2">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">{selectedExercise.name}</CardTitle>
            <CardDescription>{selectedExercise.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Timer */}
            <div className="text-center">
              <div className="text-5xl font-mono font-bold mb-4">{formatTime(timer)}</div>
              <div className="text-sm text-muted-foreground mb-2">
                of {selectedExercise.duration_minutes}:00
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4">
              <Button variant="outline" size="lg" onClick={() => { setTimer(0); setCurrentStep(0); }}>
                <RotateCcw className="h-5 w-5" />
              </Button>
              <Button size="lg" onClick={() => setIsPlaying(!isPlaying)} className="px-8">
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              <Button variant="outline" size="lg" onClick={handleComplete}>
                <CheckCircle className="h-5 w-5" />
              </Button>
            </div>

            {/* Instructions */}
            <div className="space-y-3">
              <h3 className="font-semibold">Instructions</h3>
              <div className="space-y-2">
                {instructions.map((instruction, index) => (
                  <div key={index} onClick={() => setCurrentStep(index)}
                    className={cn('p-3 rounded-lg border cursor-pointer transition-all',
                      currentStep === index ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50')}>
                    <span className="font-medium mr-2">{index + 1}.</span>
                    {instruction}
                  </div>
                ))}
              </div>
            </div>

            {/* Benefits */}
            {selectedExercise.benefits && (
              <div className="space-y-2">
                <h3 className="font-semibold">Benefits</h3>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {selectedExercise.benefits.map((benefit, i) => (
                    <li key={i}>{benefit}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // Category View
  if (currentView === 'category' && selectedCategory) {
    const exercises = getExercisesForCategory(selectedCategory)
    const categoryInfo = categories.find(c => c.key === selectedCategory)
    
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={handleBack} className="mb-2">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Categories
        </Button>
        
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span className="text-3xl">{categoryInfo?.icon}</span>
            {categoryInfo?.name} Exercises
          </h1>
          <p className="text-muted-foreground">Choose an exercise to begin</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {exercises.map((exercise) => (
            <Card key={exercise.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleExerciseClick(exercise)}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {exercise.rating?.toFixed(1) || '4.5'}
                  </div>
                </div>
                <CardTitle className="text-base mt-3">{exercise.name}</CardTitle>
                <CardDescription className="line-clamp-2">{exercise.description}</CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {exercise.duration_minutes} min
                  </div>
                  <span className="capitalize">{exercise.difficulty_level}</span>
                </div>
                <Button className="w-full">
                  <Play className="mr-2 h-4 w-4" /> Start Exercise
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Get all exercises for display
  const allExercises = Object.values(builtInExercises).flat()
  const displayExercises = interventions && interventions.length > 0 ? interventions : allExercises

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Therapeutic Interventions</h1>
        <p className="text-muted-foreground">
          Evidence-based exercises to help manage your mental health
        </p>
      </div>

      {/* Personalized Plan Banner */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-indigo-100">
                <Target className="h-8 w-8 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-indigo-900">Your Personalized Plan</h2>
                <p className="text-sm text-indigo-700">
                  A comprehensive 4-week intervention program based on your assessment results
                </p>
              </div>
            </div>
            <Link to="/interventions/my-plan">
              <Button className="bg-indigo-600 hover:bg-indigo-700">
                View My Plan
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Mind Reprogramming Therapy Card */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-100">
                <Brain className="h-8 w-8 text-purple-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-purple-900">Mind Reprogramming Therapy</h2>
                <p className="text-sm text-purple-700">
                  Rewire your brain using RAS neuroscience, 5 Second Rule, and visualization techniques
                </p>
              </div>
            </div>
            <Link to="/interventions/mind-reprogramming">
              <Button className="bg-purple-600 hover:bg-purple-700">
                Start Training
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Categories - Order: CBT, Grounding, Breathing, Meditation, Sport, Nutrition */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {/* Built-in categories first */}
        {categories.map((cat) => (
          <Card key={cat.name} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleCategoryClick(cat.key)}>
            <CardContent className="p-4 text-center">
              <span className="text-3xl">{cat.icon}</span>
              <p className="font-medium mt-2">{cat.name}</p>
            </CardContent>
          </Card>
        ))}
        {/* Sport Therapy Card */}
        <Link to="/interventions/exercise">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 text-center">
              <span className="text-3xl">🏃</span>
              <p className="font-medium mt-2">Sport</p>
            </CardContent>
          </Card>
        </Link>
        {/* Nutrition Therapy Card */}
        <Link to="/interventions/nutrition">
          <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
            <CardContent className="p-4 text-center">
              <span className="text-3xl">🥗</span>
              <p className="font-medium mt-2">Nutrition</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Featured Interventions */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Recommended for You</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayExercises.slice(0, 6).map((intervention: Intervention) => (
            <Card key={intervention.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => handleExerciseClick(intervention)}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {intervention.rating?.toFixed(1) || '4.5'}
                  </div>
                </div>
                <CardTitle className="text-base mt-3">{intervention.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {intervention.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {intervention.duration_minutes} min
                  </div>
                  <span className="capitalize">{intervention.difficulty_level}</span>
                </div>
                <Button className="w-full">
                  <Play className="mr-2 h-4 w-4" />
                  Start Exercise
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Exercises */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Exercises</CardTitle>
          <CardDescription>Short exercises you can do anytime</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {quickExercises.map((exercise) => {
              const fullExercise = builtInExercises[exercise.category]?.find(e => e.name.includes(exercise.name.split(' ')[0]))
              return (
                <div
                  key={exercise.id}
                  onClick={() => fullExercise && handleExerciseClick(fullExercise)}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{exercise.icon}</span>
                    <div>
                      <p className="font-medium">{exercise.name}</p>
                      <p className="text-sm text-muted-foreground">{exercise.duration} min</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost">
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
