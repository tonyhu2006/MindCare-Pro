import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ClipboardList, ChevronRight, Clock, AlertCircle, Lightbulb, Brain, Target, Zap, Heart, ArrowRight, Sparkles } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { api } from '@/lib/api'

interface AssessmentType {
  id: string
  code: string
  name: string
  description: string
  category: string
  estimated_duration_minutes: number
  recommended_frequency_days: number
  is_active: boolean
}

export default function AssessmentsPage() {
  const { data: assessmentTypes, isLoading } = useQuery({
    queryKey: ['assessmentTypes'],
    queryFn: async () => {
      const response = await api.get('/assessments/')
      return response.data.data as AssessmentType[]
    },
  })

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
        <h1 className="text-2xl font-bold">Mental Health Assessments</h1>
        <p className="text-muted-foreground">
          Take standardized assessments to track your mental health progress
        </p>
      </div>

      {/* Comprehensive Assessment - Primary CTA */}
      <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 shadow-lg">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex gap-3">
              <div className="p-3 rounded-full bg-white/20">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <div className="p-3 rounded-full bg-white/20">
                <Heart className="h-8 w-8 text-white" />
              </div>
              <div className="p-3 rounded-full bg-white/20">
                <Target className="h-8 w-8 text-white" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl font-bold">Comprehensive Mental Health Assessment</h2>
                <Badge className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Recommended
                </Badge>
              </div>
              <p className="text-white/90 mb-4">
                Complete a guided assessment covering anxiety (GAD-7), depression (PHQ-9), and stress (PSS-10). 
                Based on your results, you may be guided through additional assessments for a complete picture 
                of your mental health with personalized treatment recommendations.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm text-white/80 mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" /> 15-25 minutes
                </span>
                <span>•</span>
                <span>26+ questions</span>
                <span>•</span>
                <span>Personalized treatment plan</span>
              </div>
              <Link to="/assessments/comprehensive">
                <Button size="lg" className="bg-white text-blue-600 hover:bg-white/90">
                  Start Comprehensive Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Info Banner */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="flex items-start gap-4 p-4">
          <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <p className="font-medium">About these assessments</p>
            <p className="text-sm text-muted-foreground">
              These are clinically validated screening tools. They are not diagnostic 
              but can help track your symptoms over time. Always consult a healthcare 
              professional for proper diagnosis and treatment.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Individual Assessment Cards - Secondary Option */}
      <div>
        <h3 className="text-lg font-semibold mb-4 text-muted-foreground">
          Or take individual assessments:
        </h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assessmentTypes?.map((assessment) => (
            <Card key={assessment.id} className="hover:shadow-md transition-shadow opacity-80 hover:opacity-100">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <ClipboardList className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <CardTitle className="text-lg">{assessment.name}</CardTitle>
                <CardDescription>{assessment.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {assessment.estimated_duration_minutes} min
                  </div>
                  <div className="capitalize">{assessment.category}</div>
                </div>
                <Link to={`/assessments/${assessment.code}`}>
                  <Button variant="outline" className="w-full">
                    Start Assessment
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Cognitive Insights Section */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-purple-600" />
            Deep Dive: Cognitive Biases & CBT Analysis
          </CardTitle>
          <CardDescription>
            Understand thinking patterns that affect mental health and learn how to change them
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Cognitive biases are systematic errors in how our brains process information. They can distort 
            our perception of reality, leading to anxiety, depression, and stress. By understanding these 
            thinking traps, you can learn to identify and challenge them.
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <Link to="/insights/cognitive-bias">
              <Button variant="outline" className="w-full justify-start h-auto py-3">
                <div className="flex items-start gap-3">
                  <Brain className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
                  <div className="text-left">
                    <div className="font-medium">Cognitive Bias Analysis</div>
                    <div className="text-xs text-muted-foreground">
                      Learn about 10 common thinking traps
                    </div>
                  </div>
                </div>
              </Button>
            </Link>
            <Link to="/insights/cbt-triangle">
              <Button variant="outline" className="w-full justify-start h-auto py-3">
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div className="text-left">
                    <div className="font-medium">CBT Triangle</div>
                    <div className="text-xs text-muted-foreground">
                      Thoughts-Feelings-Behaviors interaction
                    </div>
                  </div>
                </div>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
