import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  Brain,
  Calendar,
  ChevronRight,
  ClipboardList,
  Heart,
  TrendingUp,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { formatDate, getMoodEmoji } from '@/lib/utils'

export default function DashboardPage() {
  const { user } = useAuthStore()

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const [tracking, assessments] = await Promise.all([
        api.get('/tracking/analytics/'),
        api.get('/assessments/history/?limit=3'),
      ])
      return {
        tracking: tracking.data.data,
        assessments: assessments.data.data,
      }
    },
  })

  const quickActions = [
    {
      title: 'Daily Check-in',
      description: 'Record how you feel today',
      icon: Heart,
      href: '/tracking',
      color: 'text-rose-500 bg-rose-50',
    },
    {
      title: 'Take Assessment',
      description: 'Measure your progress',
      icon: ClipboardList,
      href: '/assessments',
      color: 'text-blue-500 bg-blue-50',
    },
    {
      title: 'Write Journal',
      description: 'Express your thoughts',
      icon: BookOpen,
      href: '/journal',
      color: 'text-purple-500 bg-purple-50',
    },
    {
      title: 'Start Exercise',
      description: 'Practice coping skills',
      icon: Brain,
      href: '/interventions',
      color: 'text-green-500 bg-green-50',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.first_name}!
          </h1>
          <p className="text-muted-foreground">
            {formatDate(new Date())} • How are you feeling today?
          </p>
        </div>
        <Link to="/tracking">
          <Button>
            <Heart className="mr-2 h-4 w-4" />
            Daily Check-in
          </Button>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link key={action.title} to={action.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="p-4">
                <div className={`h-10 w-10 rounded-lg ${action.color} flex items-center justify-center mb-3`}>
                  <action.icon className="h-5 w-5" />
                </div>
                <h3 className="font-medium">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-3 gap-4">
        {/* Mood Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Mood This Week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-3xl">
                {getMoodEmoji(dashboardData?.tracking?.dominant_mood || 'neutral')}
              </span>
              <div>
                <p className="font-medium capitalize">
                  {dashboardData?.tracking?.dominant_mood || 'No data'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {dashboardData?.tracking?.mood_entries || 0} entries
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Streak */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-4 w-4 text-primary" />
              Current Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold">
                {dashboardData?.tracking?.streak || 0}
              </span>
              <span className="text-muted-foreground">days</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Keep it up! Consistency is key.
            </p>
          </CardContent>
        </Card>

        {/* Progress */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Weekly Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-green-500">
                +{dashboardData?.tracking?.improvement || 0}%
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Compared to last week
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Assessments */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Assessments</CardTitle>
            <CardDescription>Your latest mental health check-ins</CardDescription>
          </div>
          <Link to="/assessments">
            <Button variant="ghost" size="sm">
              View all
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {dashboardData?.assessments && dashboardData.assessments.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.assessments.map((assessment: {
                id: string
                assessment_type: { name: string }
                total_score: number
                severity: string
                completed_at: string
              }) => (
                <div
                  key={assessment.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div>
                    <p className="font-medium">{assessment.assessment_type.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(assessment.completed_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">Score: {assessment.total_score}</p>
                    <p className="text-sm capitalize text-muted-foreground">
                      {assessment.severity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <ClipboardList className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No assessments yet</p>
              <Link to="/assessments">
                <Button variant="link" className="mt-2">
                  Take your first assessment
                </Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
