import { useQuery } from '@tanstack/react-query'
import { TrendingUp, Calendar, Target, Award, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { formatDate, getMoodEmoji, getMoodColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface ProgressData {
  mood_trend: { date: string; value: number; mood: string }[]
  assessment_scores: { date: string; type: string; score: number }[]
  streak: number
  total_entries: number
  achievements: { id: string; name: string; description: string; earned_at: string }[]
  goals: { id: string; title: string; progress: number; target: number }[]
}

export default function ProgressPage() {
  const { data: progress, isLoading } = useQuery({
    queryKey: ['progress'],
    queryFn: async () => {
      const response = await api.get('/analytics/progress/')
      return response.data.data as ProgressData
    },
  })

  // Mock data for visualization
  const mockMoodData = [
    { date: '2025-11-19', value: 7, mood: 'happy' },
    { date: '2025-11-20', value: 5, mood: 'neutral' },
    { date: '2025-11-21', value: 6, mood: 'calm' },
    { date: '2025-11-22', value: 4, mood: 'anxious' },
    { date: '2025-11-23', value: 7, mood: 'happy' },
    { date: '2025-11-24', value: 8, mood: 'happy' },
    { date: '2025-11-25', value: 6, mood: 'calm' },
  ]

  const moodData = progress?.mood_trend || mockMoodData

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Your Progress</h1>
        <p className="text-muted-foreground">
          Track your mental wellness journey over time
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress?.streak || 7}</p>
                <p className="text-sm text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress?.total_entries || 42}</p>
                <p className="text-sm text-muted-foreground">Total Entries</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Target className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">3/5</p>
                <p className="text-sm text-muted-foreground">Goals Met</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Award className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{progress?.achievements?.length || 5}</p>
                <p className="text-sm text-muted-foreground">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Mood Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Mood Trend</CardTitle>
          <CardDescription>Your mood over the past 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-end justify-between gap-2">
            {moodData.map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="relative w-full flex justify-center">
                  <div
                    className={cn(
                      'w-full max-w-[40px] rounded-t-lg transition-all',
                      getMoodColor(day.mood)
                    )}
                    style={{ height: `${day.value * 20}px` }}
                  />
                </div>
                <span className="text-xl">{getMoodEmoji(day.mood)}</span>
                <span className="text-xs text-muted-foreground">
                  {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Goals Progress */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Goals</CardTitle>
            <CardDescription>Track your wellness goals</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            Add Goal
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { title: 'Daily meditation', progress: 5, target: 7, unit: 'days' },
            { title: 'Journal entries', progress: 12, target: 15, unit: 'entries' },
            { title: 'Exercise sessions', progress: 3, target: 5, unit: 'sessions' },
          ].map((goal, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{goal.title}</span>
                <span className="text-muted-foreground">
                  {goal.progress}/{goal.target} {goal.unit}
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(goal.progress / goal.target) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Achievements */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>Milestones you've reached</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { name: 'First Check-in', description: 'Completed your first mood check-in', icon: '🎉', date: '2025-11-18' },
              { name: '7-Day Streak', description: 'Logged in for 7 consecutive days', icon: '🔥', date: '2025-11-24' },
              { name: 'Journal Master', description: 'Wrote 10 journal entries', icon: '📝', date: '2025-11-23' },
            ].map((achievement, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 rounded-lg border bg-card"
              >
                <span className="text-2xl">{achievement.icon}</span>
                <div>
                  <p className="font-medium">{achievement.name}</p>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {formatDate(achievement.date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Insights</CardTitle>
          <CardDescription>Patterns and observations from your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            { text: 'Your mood tends to be better on days when you exercise', type: 'positive' },
            { text: 'Sleep quality has improved by 15% this week', type: 'positive' },
            { text: 'Consider adding more relaxation activities on Mondays', type: 'suggestion' },
          ].map((insight, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">
                  {insight.type === 'positive' ? '✨' : '💡'}
                </span>
                <p className="text-sm">{insight.text}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
