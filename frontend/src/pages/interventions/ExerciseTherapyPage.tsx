import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain,
  Sparkles,
  Shield,
  Heart,
  Activity,
  Moon,
  Zap,
  Clock,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  CheckCircle,
  Info,
  ArrowLeft,
  Dumbbell,
  Flame,
  TreePine,
  Users,
  Footprints,
  Award,
  TrendingUp,
  Timer,
  Smile,
  LineChart
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  EXERCISE_NEUROSCIENCE,
  EXERCISE_FACTS,
  EXERCISE_TYPES,
  EXERCISE_PRESCRIPTIONS,
  QUICK_START_TIPS,
  EXERCISE_BARRIERS,
  ExerciseType,
  NeuroscienceMechanism
} from '@/data/exerciseTherapy'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, Sparkles, Shield, Heart, Activity, Moon, Zap, Clock, Dumbbell, Flame,
  TreePine, Users, Footprints, Award, TrendingUp, Timer, Smile, LineChart,
  Flower: Sparkles, Sunrise: Zap
}

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' },
  yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200' },
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-200' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' }
}

const CONDITION_COLORS = {
  anxiety: 'bg-blue-100 text-blue-800',
  depression: 'bg-purple-100 text-purple-800',
  stress: 'bg-orange-100 text-orange-800',
  sleep: 'bg-indigo-100 text-indigo-800',
  focus: 'bg-green-100 text-green-800'
}

function NeuroscienceCard({ mechanism }: { mechanism: NeuroscienceMechanism }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = ICON_MAP[mechanism.icon] || Brain

  return (
    <Card className="h-full">
      <CardHeader className="cursor-pointer pb-3" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">{mechanism.name}</CardTitle>
              <CardDescription className="mt-1">{mechanism.description}</CardDescription>
            </div>
          </div>
          <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-0">
          <ul className="space-y-2">
            {mechanism.details.map((detail, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                {detail}
              </li>
            ))}
          </ul>
        </CardContent>
      )}
    </Card>
  )
}

function ExerciseTypeCard({ exercise, onSelect }: { exercise: ExerciseType; onSelect: () => void }) {
  const Icon = ICON_MAP[exercise.icon] || Activity
  const colors = COLOR_MAP[exercise.color] || COLOR_MAP.blue

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onSelect}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className={`p-2 rounded-lg ${colors.bg}`}>
            <Icon className={`h-5 w-5 ${colors.text}`} />
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </div>
        <CardTitle className="text-base mt-2">{exercise.name}</CardTitle>
        <CardDescription className="line-clamp-2">{exercise.description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1 mb-3">
          {exercise.bestFor.slice(0, 3).map(condition => (
            <Badge key={condition} variant="secondary" className={`text-xs ${CONDITION_COLORS[condition]}`}>
              {condition}
            </Badge>
          ))}
        </div>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {exercise.duration}
          </span>
          <span className="capitalize">{exercise.intensity} intensity</span>
        </div>
      </CardContent>
    </Card>
  )
}

function ExerciseDetailView({ exercise, onBack }: { exercise: ExerciseType; onBack: () => void }) {
  const Icon = ICON_MAP[exercise.icon] || Activity
  const colors = COLOR_MAP[exercise.color] || COLOR_MAP.blue

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Exercise Types
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-lg ${colors.bg}`}>
              <Icon className={`h-8 w-8 ${colors.text}`} />
            </div>
            <div>
              <CardTitle className="text-xl">{exercise.name}</CardTitle>
              <CardDescription>{exercise.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="p-3 rounded-lg bg-muted/50 text-center">
              <Clock className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm font-medium">{exercise.duration}</p>
              <p className="text-xs text-muted-foreground">Duration</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 text-center">
              <Activity className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm font-medium capitalize">{exercise.intensity}</p>
              <p className="text-xs text-muted-foreground">Intensity</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50 text-center">
              <TrendingUp className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
              <p className="text-sm font-medium">{exercise.frequency}</p>
              <p className="text-xs text-muted-foreground">Frequency</p>
            </div>
          </div>

          {/* Best For */}
          <div>
            <h3 className="font-semibold mb-2">Best For</h3>
            <div className="flex flex-wrap gap-2">
              {exercise.bestFor.map(condition => (
                <Badge key={condition} className={CONDITION_COLORS[condition]}>
                  {condition}
                </Badge>
              ))}
            </div>
          </div>

          {/* Mental Health Benefits */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-primary" />
              Mental Health Benefits
            </h3>
            <ul className="space-y-2">
              {exercise.mentalHealthBenefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Examples */}
          <div>
            <h3 className="font-semibold mb-2">Examples</h3>
            <div className="flex flex-wrap gap-2">
              {exercise.examples.map((example, i) => (
                <Badge key={i} variant="outline">{example}</Badge>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <Info className="h-5 w-5" />
              Tips for Success
            </h3>
            <ul className="space-y-1">
              {exercise.tips.map((tip, i) => (
                <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                  <span>•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Contraindications */}
          {exercise.contraindications && exercise.contraindications.length > 0 && (
            <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
              <h3 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Cautions
              </h3>
              <ul className="space-y-1">
                {exercise.contraindications.map((item, i) => (
                  <li key={i} className="text-sm text-yellow-700 flex items-start gap-2">
                    <span>•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function WeeklyPlanView({ prescription }: { prescription: typeof EXERCISE_PRESCRIPTIONS[0] }) {
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              {prescription.name}
            </CardTitle>
            <CardDescription>
              A structured weekly program for {prescription.targetCondition}
            </CardDescription>
          </div>
          <Badge className={prescription.targetCondition === 'anxiety' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}>
            {prescription.targetCondition}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Weekly Grid */}
        <div className="grid gap-3">
          {days.map((day, i) => {
            const exercise = prescription.weeklyPlan[day]
            return (
              <div key={day} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-12 text-center">
                  <p className="font-semibold text-sm">{dayLabels[i]}</p>
                </div>
                <div className="flex-1">
                  <p className="font-medium">{exercise.activity}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {exercise.duration}
                    </span>
                    <span>{exercise.intensity}</span>
                  </div>
                  {exercise.notes && (
                    <p className="text-xs text-primary mt-1">{exercise.notes}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Progression Tips */}
        <div className="p-4 rounded-lg bg-green-50 border border-green-200">
          <h4 className="font-medium text-green-800 mb-2">Progression Tips</h4>
          <ul className="space-y-1">
            {prescription.progressionTips.map((tip, i) => (
              <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </div>

        {/* Warnings */}
        <div className="p-4 rounded-lg bg-yellow-50 border border-yellow-200">
          <h4 className="font-medium text-yellow-800 mb-2">Important Notes</h4>
          <ul className="space-y-1">
            {prescription.warnings.map((warning, i) => (
              <li key={i} className="text-sm text-yellow-700 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {warning}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

export default function ExerciseTherapyPage() {
  const [selectedExercise, setSelectedExercise] = useState<ExerciseType | null>(null)

  if (selectedExercise) {
    return (
      <div className="container mx-auto py-6 max-w-4xl">
        <ExerciseDetailView exercise={selectedExercise} onBack={() => setSelectedExercise(null)} />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-8">
      {/* Header */}
      <div>
        <Link to="/interventions">
          <Button variant="ghost" size="sm" className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Interventions
          </Button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Activity className="h-7 w-7 text-primary" />
          Exercise & Sport Therapy
        </h1>
        <p className="text-muted-foreground">
          Science-based physical activity interventions for anxiety and depression
        </p>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-blue-100">
              <Brain className="h-8 w-8 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-blue-900">Exercise is Medicine</h2>
              <p className="text-blue-800 leading-relaxed">
                Physical exercise is one of the most powerful interventions for mental health. Research shows 
                that regular exercise is <strong>as effective as antidepressant medication</strong> for mild 
                to moderate depression, with a 50% reduction in symptoms. For anxiety, exercise reduces 
                symptoms by 48% and builds long-term resilience.
              </p>
              <p className="text-blue-800 leading-relaxed">
                <strong>The science:</strong> Exercise increases BDNF (brain growth factor), releases 
                endorphins, regulates neurotransmitters (serotonin, dopamine), and reduces cortisol. 
                These are the same targets as psychiatric medications - but with positive side effects.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Facts */}
      <div>
        <h2 className="text-lg font-semibold mb-4">The Science: Key Research Findings</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXERCISE_FACTS.slice(0, 3).map(fact => {
            const Icon = ICON_MAP[fact.icon] || Award
            return (
              <Card key={fact.id} className="h-full">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{fact.title}</h3>
                      <p className="text-sm text-muted-foreground">{fact.content}</p>
                      {fact.source && (
                        <p className="text-xs text-muted-foreground mt-2 italic">Source: {fact.source}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="types" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="types">Exercise Types</TabsTrigger>
          <TabsTrigger value="science">Brain Science</TabsTrigger>
          <TabsTrigger value="programs">Weekly Programs</TabsTrigger>
          <TabsTrigger value="barriers">Overcome Barriers</TabsTrigger>
        </TabsList>

        {/* Exercise Types Tab */}
        <TabsContent value="types" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Exercise Types for Mental Health</h2>
            <p className="text-muted-foreground mb-4">
              Different types of exercise offer different benefits. Click on any type to learn more.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXERCISE_TYPES.map(exercise => (
                <ExerciseTypeCard
                  key={exercise.id}
                  exercise={exercise}
                  onSelect={() => setSelectedExercise(exercise)}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Brain Science Tab */}
        <TabsContent value="science" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">How Exercise Changes Your Brain</h2>
            <p className="text-muted-foreground mb-4">
              Understanding the neuroscience helps you appreciate why exercise is so powerful for mental health.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {EXERCISE_NEUROSCIENCE.map(mechanism => (
                <NeuroscienceCard key={mechanism.id} mechanism={mechanism} />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Weekly Programs Tab */}
        <TabsContent value="programs" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Structured Weekly Programs</h2>
            <p className="text-muted-foreground mb-4">
              Evidence-based exercise prescriptions designed for specific conditions.
            </p>
            <div className="space-y-6">
              {EXERCISE_PRESCRIPTIONS.map(prescription => (
                <WeeklyPlanView key={prescription.id} prescription={prescription} />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Barriers Tab */}
        <TabsContent value="barriers" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Overcoming Common Barriers</h2>
            <p className="text-muted-foreground mb-4">
              Everyone faces obstacles to exercise. Here are evidence-based solutions.
            </p>
            <div className="space-y-4">
              {EXERCISE_BARRIERS.map((item, i) => (
                <Card key={i}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-orange-500" />
                      "{item.barrier}"
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <ul className="space-y-2">
                      {item.solutions.map((solution, j) => (
                        <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {solution}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Start Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            Quick Start Tips
          </CardTitle>
          <CardDescription>Simple strategies to begin your exercise journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUICK_START_TIPS.map((tip, i) => {
              const Icon = ICON_MAP[tip.icon] || Zap
              return (
                <div key={i} className="p-4 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <h4 className="font-medium">{tip.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{tip.tip}</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Disclaimer */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-800">Important Note</h3>
              <p className="text-sm text-yellow-700">
                Exercise therapy is a complement to, not a replacement for, professional mental health treatment. 
                Consult with a healthcare provider before starting a new exercise program, especially if you have 
                physical health conditions. Start slowly and listen to your body.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
