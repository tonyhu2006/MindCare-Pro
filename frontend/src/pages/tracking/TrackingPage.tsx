import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Heart, Moon, Activity, Smile, Loader2, ArrowLeft } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { cn, getMoodEmoji } from '@/lib/utils'

type TrackingView = 'main' | 'mood' | 'sleep' | 'activity' | 'checkin'

const moods = [
  { value: 'happy', label: 'Happy', emoji: '😊' },
  { value: 'calm', label: 'Calm', emoji: '😌' },
  { value: 'neutral', label: 'Neutral', emoji: '😐' },
  { value: 'anxious', label: 'Anxious', emoji: '😰' },
  { value: 'sad', label: 'Sad', emoji: '😢' },
  { value: 'angry', label: 'Angry', emoji: '😠' },
]

const sleepQualities = [
  { value: 'excellent', label: 'Excellent', emoji: '😴' },
  { value: 'good', label: 'Good', emoji: '🙂' },
  { value: 'fair', label: 'Fair', emoji: '😐' },
  { value: 'poor', label: 'Poor', emoji: '😫' },
  { value: 'terrible', label: 'Terrible', emoji: '😵' },
]

const activityCategories = [
  { value: 'exercise', label: 'Exercise' },
  { value: 'social', label: 'Social' },
  { value: 'work', label: 'Work' },
  { value: 'hobby', label: 'Hobby' },
  { value: 'self_care', label: 'Self Care' },
  { value: 'other', label: 'Other' },
]

export default function TrackingPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [currentView, setCurrentView] = useState<TrackingView>('main')
  
  // Mood state
  const [selectedMood, setSelectedMood] = useState<string | null>(null)
  const [moodIntensity, setMoodIntensity] = useState(5)
  const [moodNotes, setMoodNotes] = useState('')

  // Sleep state
  const [sleepHours, setSleepHours] = useState(7)
  const [sleepQuality, setSleepQuality] = useState<string | null>(null)
  const [bedtime, setBedtime] = useState('22:00')
  const [wakeTime, setWakeTime] = useState('06:00')
  const [sleepNotes, setSleepNotes] = useState('')

  // Activity state
  const [activityName, setActivityName] = useState('')
  const [activityCategory, setActivityCategory] = useState<string | null>(null)
  const [activityDuration, setActivityDuration] = useState(30)
  const [pleasureRating, setPleasureRating] = useState(5)
  const [activityNotes, setActivityNotes] = useState('')

  // Daily check-in state
  const [overallMood, setOverallMood] = useState(5)
  const [anxietyLevel, setAnxietyLevel] = useState(3)
  const [energyLevel, setEnergyLevel] = useState(5)
  const [checkinSleepQuality, setCheckinSleepQuality] = useState(5)
  const [tookMedication, setTookMedication] = useState(false)
  const [exercised, setExercised] = useState(false)
  const [ateWell, setAteWell] = useState(false)
  const [practicedMindfulness, setPracticedMindfulness] = useState(false)
  const [gratitudeItems, setGratitudeItems] = useState('')

  // Mutations
  const moodMutation = useMutation({
    mutationFn: async (data: { mood_type: string; intensity: number; notes?: string }) => {
      const response = await api.post('/symptoms/mood/', {
        ...data,
        recorded_at: new Date().toISOString(),
      })
      return response.data
    },
    onSuccess: () => {
      toast({ title: 'Mood recorded!', description: 'Your mood has been saved successfully.' })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      resetMoodForm()
      setCurrentView('main')
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save mood. Please try again.' })
    },
  })

  const sleepMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const response = await api.post('/symptoms/sleep/', data)
      return response.data
    },
    onSuccess: () => {
      toast({ title: 'Sleep recorded!', description: 'Your sleep data has been saved.' })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      resetSleepForm()
      setCurrentView('main')
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save sleep data. Please try again.' })
    },
  })

  const activityMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const response = await api.post('/symptoms/activity/', data)
      return response.data
    },
    onSuccess: () => {
      toast({ title: 'Activity recorded!', description: 'Your activity has been saved.' })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      resetActivityForm()
      setCurrentView('main')
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save activity. Please try again.' })
    },
  })

  const checkinMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const response = await api.post('/symptoms/checkin/', data)
      return response.data
    },
    onSuccess: () => {
      toast({ title: 'Check-in complete!', description: 'Your daily check-in has been saved.' })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      resetCheckinForm()
      setCurrentView('main')
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save check-in. Please try again.' })
    },
  })

  // Reset functions
  const resetMoodForm = () => {
    setSelectedMood(null)
    setMoodIntensity(5)
    setMoodNotes('')
  }

  const resetSleepForm = () => {
    setSleepHours(7)
    setSleepQuality(null)
    setBedtime('22:00')
    setWakeTime('06:00')
    setSleepNotes('')
  }

  const resetActivityForm = () => {
    setActivityName('')
    setActivityCategory(null)
    setActivityDuration(30)
    setPleasureRating(5)
    setActivityNotes('')
  }

  const resetCheckinForm = () => {
    setOverallMood(5)
    setAnxietyLevel(3)
    setEnergyLevel(5)
    setCheckinSleepQuality(5)
    setTookMedication(false)
    setExercised(false)
    setAteWell(false)
    setPracticedMindfulness(false)
    setGratitudeItems('')
  }

  // Submit handlers
  const handleMoodSubmit = () => {
    if (!selectedMood) return
    moodMutation.mutate({
      mood_type: selectedMood,
      intensity: moodIntensity,
      notes: moodNotes || undefined,
    })
  }

  const handleSleepSubmit = () => {
    if (!sleepQuality) return
    const today = new Date().toISOString().split('T')[0]
    sleepMutation.mutate({
      sleep_date: today,
      bedtime: bedtime,
      wake_time: wakeTime,
      total_sleep_minutes: sleepHours * 60,
      quality: sleepQuality,
      quality_score: sleepQualities.findIndex(q => q.value === sleepQuality) + 1,
      notes: sleepNotes || undefined,
    })
  }

  const handleActivitySubmit = () => {
    if (!activityName || !activityCategory) return
    const today = new Date().toISOString().split('T')[0]
    activityMutation.mutate({
      activity_name: activityName,
      category: activityCategory,
      duration_minutes: activityDuration,
      pleasure_rating: pleasureRating,
      activity_date: today,
      notes: activityNotes || undefined,
    })
  }

  const handleCheckinSubmit = () => {
    const today = new Date().toISOString().split('T')[0]
    const items = gratitudeItems.split('\n').filter((item: string) => item.trim())
    checkinMutation.mutate({
      check_in_date: today,
      overall_mood: overallMood,
      anxiety_level: anxietyLevel,
      energy_level: energyLevel,
      sleep_quality: checkinSleepQuality,
      took_medication: tookMedication,
      exercised: exercised,
      ate_well: ateWell,
      practiced_mindfulness: practicedMindfulness,
      gratitude_items: items.length > 0 ? items : undefined,
    })
  }

  // Render Sleep Tracking View
  if (currentView === 'sleep') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setCurrentView('main')} className="mb-2">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tracking
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-indigo-600" /> Sleep Tracking
            </CardTitle>
            <CardDescription>Log your sleep duration and quality</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Bedtime</label>
                <input type="time" value={bedtime} onChange={(e) => setBedtime(e.target.value)}
                  className="w-full p-2 rounded-lg border border-input bg-background" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Wake Time</label>
                <input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)}
                  className="w-full p-2 rounded-lg border border-input bg-background" />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Hours of Sleep</span>
                <span className="font-medium">{sleepHours} hours</span>
              </div>
              <input type="range" min="0" max="12" step="0.5" value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Sleep Quality</label>
              <div className="grid grid-cols-5 gap-2">
                {sleepQualities.map((q) => (
                  <button key={q.value} onClick={() => setSleepQuality(q.value)}
                    className={cn('flex flex-col items-center gap-1 p-3 rounded-lg border transition-all',
                      sleepQuality === q.value ? 'border-primary bg-primary/5 ring-2 ring-primary' : 'border-border hover:border-primary/50')}>
                    <span className="text-2xl">{q.emoji}</span>
                    <span className="text-xs">{q.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes (optional)</label>
              <textarea value={sleepNotes} onChange={(e) => setSleepNotes(e.target.value)}
                placeholder="Any notes about your sleep..." className="w-full min-h-[80px] p-3 rounded-lg border border-input bg-background resize-none" />
            </div>
            <Button onClick={handleSleepSubmit} disabled={!sleepQuality || sleepMutation.isPending} className="w-full">
              {sleepMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Sleep Record'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Render Activity Log View
  if (currentView === 'activity') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setCurrentView('main')} className="mb-2">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tracking
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-green-600" /> Activity Log
            </CardTitle>
            <CardDescription>Track your activities and how they made you feel</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Activity Name</label>
              <input type="text" value={activityName} onChange={(e) => setActivityName(e.target.value)}
                placeholder="e.g., Morning walk, Yoga, Reading..." className="w-full p-2 rounded-lg border border-input bg-background" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <div className="grid grid-cols-3 gap-2">
                {activityCategories.map((cat) => (
                  <button key={cat.value} onClick={() => setActivityCategory(cat.value)}
                    className={cn('p-3 rounded-lg border text-sm transition-all',
                      activityCategory === cat.value ? 'border-primary bg-primary/5 ring-2 ring-primary' : 'border-border hover:border-primary/50')}>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Duration</span>
                <span className="font-medium">{activityDuration} minutes</span>
              </div>
              <input type="range" min="5" max="180" step="5" value={activityDuration}
                onChange={(e) => setActivityDuration(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Enjoyment Level</span>
                <span className="font-medium">{pleasureRating}/10</span>
              </div>
              <input type="range" min="1" max="10" value={pleasureRating}
                onChange={(e) => setPleasureRating(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Notes (optional)</label>
              <textarea value={activityNotes} onChange={(e) => setActivityNotes(e.target.value)}
                placeholder="How did this activity make you feel?" className="w-full min-h-[80px] p-3 rounded-lg border border-input bg-background resize-none" />
            </div>
            <Button onClick={handleActivitySubmit} disabled={!activityName || !activityCategory || activityMutation.isPending} className="w-full">
              {activityMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Save Activity'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Render Daily Check-in View
  if (currentView === 'checkin') {
    return (
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => setCurrentView('main')} className="mb-2">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Tracking
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smile className="h-5 w-5 text-amber-600" /> Daily Check-in
            </CardTitle>
            <CardDescription>Complete your daily wellness check</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span>Overall Mood</span><span className="font-medium">{overallMood}/10</span></div>
              <input type="range" min="1" max="10" value={overallMood} onChange={(e) => setOverallMood(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span>Anxiety Level</span><span className="font-medium">{anxietyLevel}/10</span></div>
              <input type="range" min="1" max="10" value={anxietyLevel} onChange={(e) => setAnxietyLevel(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span>Energy Level</span><span className="font-medium">{energyLevel}/10</span></div>
              <input type="range" min="1" max="10" value={energyLevel} onChange={(e) => setEnergyLevel(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm"><span>Sleep Quality</span><span className="font-medium">{checkinSleepQuality}/10</span></div>
              <input type="range" min="1" max="10" value={checkinSleepQuality} onChange={(e) => setCheckinSleepQuality(Number(e.target.value))} className="w-full accent-primary" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Today I...</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Took medication', value: tookMedication, setter: setTookMedication },
                  { label: 'Exercised', value: exercised, setter: setExercised },
                  { label: 'Ate well', value: ateWell, setter: setAteWell },
                  { label: 'Practiced mindfulness', value: practicedMindfulness, setter: setPracticedMindfulness },
                ].map((item) => (
                  <button key={item.label} onClick={() => item.setter(!item.value)}
                    className={cn('p-3 rounded-lg border text-sm text-left transition-all',
                      item.value ? 'border-primary bg-primary/5 ring-2 ring-primary' : 'border-border hover:border-primary/50')}>
                    {item.value ? '✓ ' : ''}{item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Gratitude (one per line)</label>
              <textarea value={gratitudeItems} onChange={(e) => setGratitudeItems(e.target.value)}
                placeholder="What are you grateful for today?" className="w-full min-h-[80px] p-3 rounded-lg border border-input bg-background resize-none" />
            </div>
            <Button onClick={handleCheckinSubmit} disabled={checkinMutation.isPending} className="w-full">
              {checkinMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : 'Complete Check-in'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Main View
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Daily Tracking</h1>
        <p className="text-muted-foreground">Track your mood, sleep, and daily activities</p>
      </div>

      {/* Quick Mood Check-in */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-500" /> How are you feeling right now?
          </CardTitle>
          <CardDescription>Select your current mood and intensity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {moods.map((mood) => (
              <button key={mood.value} onClick={() => setSelectedMood(mood.value)}
                className={cn('flex flex-col items-center gap-2 p-4 rounded-lg border transition-all',
                  selectedMood === mood.value ? 'border-primary bg-primary/5 ring-2 ring-primary' : 'border-border hover:border-primary/50')}>
                <span className="text-3xl">{mood.emoji}</span>
                <span className="text-sm font-medium">{mood.label}</span>
              </button>
            ))}
          </div>
          {selectedMood && (
            <>
              <div className="space-y-3">
                <div className="flex justify-between text-sm"><span>Intensity</span><span className="font-medium">{moodIntensity}/10</span></div>
                <input type="range" min="1" max="10" value={moodIntensity} onChange={(e) => setMoodIntensity(Number(e.target.value))} className="w-full accent-primary" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Notes (optional)</label>
                <textarea value={moodNotes} onChange={(e) => setMoodNotes(e.target.value)} placeholder="What's on your mind?"
                  className="w-full min-h-[100px] p-3 rounded-lg border border-input bg-background resize-none" />
              </div>
              <Button onClick={handleMoodSubmit} disabled={moodMutation.isPending} className="w-full">
                {moodMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : <><span className="mr-2">{getMoodEmoji(selectedMood)}</span> Save Mood</>}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {/* Other Tracking Options */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentView('sleep')}>
          <CardContent className="p-6">
            <div className="h-12 w-12 rounded-lg bg-indigo-100 flex items-center justify-center mb-4">
              <Moon className="h-6 w-6 text-indigo-600" />
            </div>
            <h3 className="font-semibold">Sleep Tracking</h3>
            <p className="text-sm text-muted-foreground mt-1">Log your sleep duration and quality</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentView('activity')}>
          <CardContent className="p-6">
            <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center mb-4">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold">Activity Log</h3>
            <p className="text-sm text-muted-foreground mt-1">Track physical activities and exercise</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setCurrentView('checkin')}>
          <CardContent className="p-6">
            <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
              <Smile className="h-6 w-6 text-amber-600" />
            </div>
            <h3 className="font-semibold">Daily Check-in</h3>
            <p className="text-sm text-muted-foreground mt-1">Complete your daily wellness check</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
