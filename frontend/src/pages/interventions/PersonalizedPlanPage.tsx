import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Brain, Wind, Sparkles, Dumbbell, Utensils, Anchor, Eye,
  ArrowLeft, ArrowRight, CheckCircle, Clock, Target,
  Calendar, TrendingUp, Play, Pause, RotateCcw,
  Info, AlertTriangle, Zap, Heart
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { api } from '@/lib/api'
import {
  generatePersonalizedPlan,
  PersonalizedPlan,
  DailyPlanItem,
  CATEGORY_INFO,
  InterventionCategory
} from '@/data/personalizedInterventionPlan'

type ViewState = 'overview' | 'daily' | 'activity' | 'progress'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, Wind, Sparkles, Dumbbell, Utensils, Anchor, Eye, Clock, Calendar,
  FileText: Brain, Square: Brain, Star: Sparkles, Footprints: Dumbbell, Droplet: Wind, User: Anchor
}

const STORAGE_KEY = 'personalized-intervention-plan'

function loadPlanFromStorage(): PersonalizedPlan | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    try { return JSON.parse(stored) } catch { return null }
  }
  return null
}

function savePlanToStorage(plan: PersonalizedPlan) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plan))
}

export default function PersonalizedPlanPage() {
  const [plan, setPlan] = useState<PersonalizedPlan | null>(null)
  const [view, setView] = useState<ViewState>('overview')
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedActivity, setSelectedActivity] = useState<DailyPlanItem | null>(null)
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(0)

  // Fetch assessment history
  const { data: history } = useQuery({
    queryKey: ['assessmentHistory'],
    queryFn: async () => {
      const response = await api.get('/assessments/history/')
      return response.data.data
    },
  })

  // Generate or load plan
  useEffect(() => {
    const existingPlan = loadPlanFromStorage()
    if (existingPlan) {
      setPlan(existingPlan)
    } else if (history && history.length > 0) {
      // Extract latest scores
      const scores: { gad7?: number; phq9?: number; pss10?: number } = {}
      history.forEach((r: { assessment_code: string; score: number }) => {
        const code = r.assessment_code.toUpperCase()
        if (code === 'GAD7' || code === 'GAD-7') scores.gad7 = r.score
        if (code === 'PHQ9' || code === 'PHQ-9') scores.phq9 = r.score
        if (code === 'PSS10' || code === 'PSS-10') scores.pss10 = r.score
      })
      if (scores.gad7 || scores.phq9 || scores.pss10) {
        const newPlan = generatePersonalizedPlan(scores)
        setPlan(newPlan)
        savePlanToStorage(newPlan)
      }
    }
  }, [history])

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isTimerRunning && selectedActivity) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev >= selectedActivity.activity.duration * 60) {
            setIsTimerRunning(false)
            return prev
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isTimerRunning, selectedActivity])

  const completeActivity = (dayIndex: number, itemIndex: number) => {
    if (!plan) return
    const newPlan = { ...plan }
    newPlan.weeklyPlans[plan.currentWeek - 1].days[dayIndex].items[itemIndex].completed = true
    newPlan.weeklyPlans[plan.currentWeek - 1].days[dayIndex].items[itemIndex].completedAt = new Date().toISOString()
    newPlan.completedActivities++
    newPlan.overallProgress = Math.round((newPlan.completedActivities / newPlan.totalActivities) * 100)
    
    // Check if day is complete
    const dayItems = newPlan.weeklyPlans[plan.currentWeek - 1].days[dayIndex].items
    if (dayItems.every(item => item.completed)) {
      newPlan.weeklyPlans[plan.currentWeek - 1].days[dayIndex].overallCompleted = true
    }
    
    setPlan(newPlan)
    savePlanToStorage(newPlan)
    setSelectedActivity(null)
    setView('daily')
  }

  const resetPlan = () => {
    localStorage.removeItem(STORAGE_KEY)
    if (history && history.length > 0) {
      const scores: { gad7?: number; phq9?: number; pss10?: number } = {}
      history.forEach((r: { assessment_code: string; score: number }) => {
        const code = r.assessment_code.toUpperCase()
        if (code === 'GAD7' || code === 'GAD-7') scores.gad7 = r.score
        if (code === 'PHQ9' || code === 'PHQ-9') scores.phq9 = r.score
        if (code === 'PSS10' || code === 'PSS-10') scores.pss10 = r.score
      })
      const newPlan = generatePersonalizedPlan(scores)
      setPlan(newPlan)
      savePlanToStorage(newPlan)
    }
  }

  if (!plan) {
    return (
      <div className="container mx-auto py-6 max-w-4xl">
        <Card>
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Assessment Data</h2>
            <p className="text-muted-foreground mb-4">
              Please complete at least one assessment (GAD-7, PHQ-9, or PSS-10) to generate your personalized plan.
            </p>
            <Link to="/assessments">
              <Button>Take Assessment</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentWeekPlan = plan.weeklyPlans[plan.currentWeek - 1]
  const todayPlan = currentWeekPlan?.days[selectedDay]

  // Overview View
  if (view === 'overview') {
    return (
      <div className="container mx-auto py-6 max-w-4xl space-y-6">
        <div>
          <Link to="/interventions">
            <Button variant="ghost" size="sm" className="mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
          </Link>
          <h1 className="text-2xl font-bold">Your Personalized Plan</h1>
          <p className="text-muted-foreground">A tailored intervention program based on your assessment results</p>
        </div>

        {/* Status Summary */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold">Week {plan.currentWeek} of 4</h2>
                <p className="text-sm text-muted-foreground">
                  {currentWeekPlan?.startDate} - {currentWeekPlan?.endDate}
                </p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary">{plan.overallProgress}%</p>
                <p className="text-sm text-muted-foreground">Overall Progress</p>
              </div>
            </div>
            <Progress value={plan.overallProgress} className="h-3" />
            <p className="text-sm text-muted-foreground mt-2">
              {plan.completedActivities} of {plan.totalActivities} activities completed
            </p>
          </CardContent>
        </Card>

        {/* Assessment Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Based on Your Assessment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              {plan.assessmentScores.gad7 !== undefined && (
                <div className="text-center p-3 rounded-lg bg-blue-50">
                  <Zap className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">GAD-7</p>
                  <p className="text-lg font-bold text-blue-600">{plan.assessmentScores.gad7}</p>
                  <Badge variant="secondary" className="text-xs">{plan.severityLevels.anxiety}</Badge>
                </div>
              )}
              {plan.assessmentScores.phq9 !== undefined && (
                <div className="text-center p-3 rounded-lg bg-purple-50">
                  <Heart className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">PHQ-9</p>
                  <p className="text-lg font-bold text-purple-600">{plan.assessmentScores.phq9}</p>
                  <Badge variant="secondary" className="text-xs">{plan.severityLevels.depression}</Badge>
                </div>
              )}
              {plan.assessmentScores.pss10 !== undefined && (
                <div className="text-center p-3 rounded-lg bg-orange-50">
                  <Brain className="h-5 w-5 text-orange-600 mx-auto mb-1" />
                  <p className="text-sm font-medium">PSS-10</p>
                  <p className="text-lg font-bold text-orange-600">{plan.assessmentScores.pss10}</p>
                  <Badge variant="secondary" className="text-xs">{plan.severityLevels.stress}</Badge>
                </div>
              )}
            </div>
            {plan.primaryConcern && (
              <p className="text-sm text-muted-foreground mt-4 text-center">
                Primary focus: <strong className="capitalize">{plan.primaryConcern}</strong>
              </p>
            )}
          </CardContent>
        </Card>

        {/* Focus Areas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your Focus Areas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {currentWeekPlan?.focusAreas.map(area => {
                const info = CATEGORY_INFO[area]
                const Icon = ICON_MAP[info.icon] || Brain
                return (
                  <Badge key={area} variant="outline" className="py-2 px-3">
                    <Icon className="h-4 w-4 mr-2" />
                    {info.name}
                  </Badge>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* Weekly Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              This Week's Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {currentWeekPlan?.goals.map((goal, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1" />
                  <p>{goal}</p>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={() => setView('daily')} className="flex-1">
            Start Today's Plan
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
          <Button variant="outline" onClick={() => setView('progress')}>
            <TrendingUp className="h-4 w-4 mr-2" />
            Progress
          </Button>
          <Button variant="ghost" onClick={resetPlan}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
    )
  }

  // Daily View
  if (view === 'daily' && todayPlan) {
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    const completedCount = todayPlan.items.filter(i => i.completed).length

    return (
      <div className="container mx-auto py-6 max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => setView('overview')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Overview
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={selectedDay === 0} onClick={() => setSelectedDay(prev => prev - 1)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" disabled={selectedDay === 6} onClick={() => setSelectedDay(prev => prev + 1)}>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{dayNames[selectedDay]}</CardTitle>
                <CardDescription>{todayPlan.date}</CardDescription>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold">{completedCount}/{todayPlan.items.length}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
            <Progress value={(completedCount / todayPlan.items.length) * 100} className="h-2 mt-2" />
          </CardHeader>
        </Card>

        {/* Day's Activities */}
        <div className="space-y-4">
          {todayPlan.items.map((item, index) => {
            const info = CATEGORY_INFO[item.activity.category]
            const Icon = ICON_MAP[info.icon] || Brain
            const timeLabels = { morning: '🌅 Morning', afternoon: '☀️ Afternoon', evening: '🌙 Evening', anytime: '⏰ Anytime' }
            
            return (
              <Card key={index} className={item.completed ? 'bg-green-50 border-green-200' : ''}>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${item.completed ? 'bg-green-100' : 'bg-primary/10'}`}>
                      <Icon className={`h-6 w-6 ${item.completed ? 'text-green-600' : 'text-primary'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">{timeLabels[item.timeSlot]}</Badge>
                        <Badge variant="secondary" className="text-xs">{info.name}</Badge>
                        {item.completed && <CheckCircle className="h-4 w-4 text-green-600" />}
                      </div>
                      <h3 className="font-semibold">{item.activity.name}</h3>
                      <p className="text-sm text-muted-foreground">{item.activity.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {item.activity.duration} min
                        </span>
                      </div>
                    </div>
                    {!item.completed && (
                      <Button onClick={() => { setSelectedActivity(item); setView('activity'); setTimerSeconds(0); }}>
                        Start
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  // Activity View (Guided Exercise)
  if (view === 'activity' && selectedActivity) {
    const activity = selectedActivity.activity
    const info = CATEGORY_INFO[activity.category]
    const Icon = ICON_MAP[info.icon] || Brain
    const progress = (timerSeconds / (activity.duration * 60)) * 100
    const minutes = Math.floor(timerSeconds / 60)
    const seconds = timerSeconds % 60

    return (
      <div className="container mx-auto py-6 max-w-2xl space-y-6">
        <Button variant="ghost" onClick={() => { setView('daily'); setIsTimerRunning(false); }}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Daily Plan
        </Button>

        <Card>
          <CardHeader className="text-center">
            <div className={`p-4 rounded-full bg-primary/10 w-20 h-20 mx-auto flex items-center justify-center`}>
              <Icon className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="mt-4">{activity.name}</CardTitle>
            <CardDescription>{activity.description}</CardDescription>
            <Badge variant="outline" className="mx-auto mt-2">{info.name}</Badge>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Timer */}
            <div className="text-center">
              <div className="text-5xl font-mono font-bold mb-2">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </div>
              <Progress value={progress} className="h-2 mb-4" />
              <p className="text-sm text-muted-foreground">Target: {activity.duration} minutes</p>
              <div className="flex justify-center gap-4 mt-4">
                <Button variant={isTimerRunning ? 'outline' : 'default'} onClick={() => setIsTimerRunning(!isTimerRunning)}>
                  {isTimerRunning ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                  {isTimerRunning ? 'Pause' : 'Start'}
                </Button>
                <Button variant="ghost" onClick={() => setTimerSeconds(0)}>
                  <RotateCcw className="h-4 w-4 mr-2" /> Reset
                </Button>
              </div>
            </div>

            {/* Instructions */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Info className="h-5 w-5 text-primary" />
                Instructions
              </h3>
              <ol className="space-y-3">
                {activity.instructions.map((instruction, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                      {i + 1}
                    </span>
                    <p>{instruction}</p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Tips */}
            <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">Tips</h4>
              <ul className="space-y-1">
                {activity.tips.map((tip, i) => (
                  <li key={i} className="text-sm text-blue-700">• {tip}</li>
                ))}
              </ul>
            </div>

            {/* Complete Button */}
            <Button className="w-full" size="lg" onClick={() => {
              const dayIndex = selectedDay
              const itemIndex = todayPlan?.items.findIndex(i => i.activity.id === activity.id) ?? -1
              if (itemIndex >= 0) completeActivity(dayIndex, itemIndex)
            }}>
              <CheckCircle className="h-5 w-5 mr-2" />
              Mark as Complete
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Progress View
  if (view === 'progress') {
    const categoryStats: Record<InterventionCategory, { completed: number; total: number }> = {
      cbt: { completed: 0, total: 0 }, grounding: { completed: 0, total: 0 },
      breathing: { completed: 0, total: 0 }, meditation: { completed: 0, total: 0 },
      sport: { completed: 0, total: 0 }, nutrition: { completed: 0, total: 0 }
    }
    
    plan.weeklyPlans.forEach(week => {
      week.days.forEach(day => {
        day.items.forEach(item => {
          categoryStats[item.activity.category].total++
          if (item.completed) categoryStats[item.activity.category].completed++
        })
      })
    })

    return (
      <div className="container mx-auto py-6 max-w-4xl space-y-6">
        <Button variant="ghost" onClick={() => setView('overview')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Overview
        </Button>

        <h1 className="text-2xl font-bold">Your Progress / 你的进度</h1>

        {/* Overall Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Overall Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <p className="text-5xl font-bold text-primary">{plan.overallProgress}%</p>
              <p className="text-muted-foreground">{plan.completedActivities} of {plan.totalActivities} activities</p>
            </div>
            <Progress value={plan.overallProgress} className="h-4" />
          </CardContent>
        </Card>

        {/* Category Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Progress by Category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(Object.keys(categoryStats) as InterventionCategory[]).map(cat => {
              const stats = categoryStats[cat]
              const info = CATEGORY_INFO[cat]
              const Icon = ICON_MAP[info.icon] || Brain
              const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
              
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{info.name}</span>
                    </div>
                    <span className="text-sm text-muted-foreground">{stats.completed}/{stats.total}</span>
                  </div>
                  <Progress value={percent} className="h-2" />
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Weekly Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              {plan.weeklyPlans.map((week, i) => {
                const weekCompleted = week.days.reduce((sum, d) => sum + d.items.filter(item => item.completed).length, 0)
                const weekTotal = week.days.reduce((sum, d) => sum + d.items.length, 0)
                const percent = Math.round((weekCompleted / weekTotal) * 100)
                
                return (
                  <div key={i} className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-sm text-muted-foreground">Week {i + 1}</p>
                    <p className="text-2xl font-bold">{percent}%</p>
                    <Progress value={percent} className="h-1 mt-2" />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
