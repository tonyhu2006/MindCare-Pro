import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Brain, 
  AlertTriangle, 
  Lightbulb, 
  ChevronDown,
  ChevronUp,
  BookOpen,
  Target,
  Heart,
  Scale,
  Users,
  Filter,
  MessageCircle,
  Eye,
  TrendingDown,
  ArrowLeft,
  Sparkles
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { COGNITIVE_BIASES, CognitiveBias } from '@/data/cognitiveBiases'

// Icon mapping
const BIAS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'all-or-nothing': Scale,
  'catastrophizing': AlertTriangle,
  'mind-reading': MessageCircle,
  'emotional-reasoning': Heart,
  'should-statements': Target,
  'personalization': Users,
  'mental-filter': Filter,
  'fortune-telling': Eye,
  'labeling': BookOpen,
  'discounting-positives': TrendingDown
}

// Category color mapping
const CATEGORY_COLORS: Record<string, string> = {
  thinking: 'bg-blue-100 text-blue-800',
  emotional: 'bg-pink-100 text-pink-800',
  behavioral: 'bg-green-100 text-green-800',
  social: 'bg-purple-100 text-purple-800'
}

const CATEGORY_LABELS: Record<string, string> = {
  thinking: 'Thinking Pattern',
  emotional: 'Emotional',
  behavioral: 'Behavioral',
  social: 'Social'
}

function BiasCard({ bias, isExpanded, onToggle }: { 
  bias: CognitiveBias
  isExpanded: boolean
  onToggle: () => void 
}) {
  const Icon = BIAS_ICONS[bias.id] || Brain
  
  const impactColor = (value: number) => {
    if (value >= 8) return 'bg-red-100 text-red-800'
    if (value >= 5) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  return (
    <Card className={`transition-all duration-200 ${isExpanded ? 'ring-2 ring-primary' : ''}`}>
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-lg">{bias.name}</CardTitle>
                <Badge variant="outline" className={CATEGORY_COLORS[bias.category]}>
                  {CATEGORY_LABELS[bias.category]}
                </Badge>
              </div>
              <CardDescription className="text-sm mt-1">{bias.description.slice(0, 80)}...</CardDescription>
            </div>
          </div>
          <Button variant="ghost" size="icon">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0 space-y-6">
          {/* Description */}
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-muted-foreground leading-relaxed">{bias.description}</p>
          </div>

          {/* Mental Health Impact */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-orange-500" />
              Mental Health Impact
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${impactColor(bias.mentalHealthImpact.anxiety)}`}>
                  {bias.mentalHealthImpact.anxiety}/10
                </div>
                <p className="text-xs text-muted-foreground mt-1">Anxiety</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${impactColor(bias.mentalHealthImpact.depression)}`}>
                  {bias.mentalHealthImpact.depression}/10
                </div>
                <p className="text-xs text-muted-foreground mt-1">Depression</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-muted/30">
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${impactColor(bias.mentalHealthImpact.stress)}`}>
                  {bias.mentalHealthImpact.stress}/10
                </div>
                <p className="text-xs text-muted-foreground mt-1">Stress</p>
              </div>
            </div>
          </div>

          {/* Common Examples */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-500" />
              Common Examples - Have you ever thought like this?
            </h4>
            <ul className="space-y-2">
              {bias.examples.map((example, i) => (
                <li key={i} className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-100">
                  <span className="text-red-500 font-bold">"</span>
                  <span className="text-red-800">{example}</span>
                  <span className="text-red-500 font-bold">"</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Challenging Questions */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Target className="h-4 w-4 text-purple-500" />
              Challenge This Thinking - Ask Yourself
            </h4>
            <ul className="space-y-2">
              {bias.challengingQuestions.map((question, i) => (
                <li key={i} className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg border border-purple-100">
                  <span className="text-purple-600 font-medium">Q{i + 1}:</span>
                  <span className="text-purple-800">{question}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Reframing Strategies */}
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-green-500" />
              Reframing Strategies - How to Change
            </h4>
            <ul className="space-y-2">
              {bias.reframingStrategies.map((strategy, i) => (
                <li key={i} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg border border-green-100">
                  <Sparkles className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span className="text-green-800">{strategy}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export default function CognitiveBiasPage() {
  const navigate = useNavigate()
  const [expandedBias, setExpandedBias] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState<string>('all')

  const filteredBiases = categoryFilter === 'all' 
    ? COGNITIVE_BIASES 
    : COGNITIVE_BIASES.filter(b => b.category === categoryFilter)

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Cognitive Bias Analysis</h1>
          <p className="text-muted-foreground">Understanding common thinking traps that affect mental health</p>
        </div>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-blue-100">
              <Brain className="h-8 w-8 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-blue-900">What are Cognitive Biases?</h2>
              <p className="text-blue-800 leading-relaxed">
                Cognitive biases are systematic errors in how our brains process information. These thinking patterns 
                are often automatic and unconscious, but they can distort our perception of reality, leading to 
                anxiety, depression, and stress.
              </p>
              <p className="text-blue-800 leading-relaxed">
                <strong>The good news:</strong> Once you can identify these thinking traps, you can learn to 
                challenge and change them. This is the core principle of Cognitive Behavioral Therapy (CBT).
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <Button 
          variant={categoryFilter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('all')}
        >
          All
        </Button>
        <Button 
          variant={categoryFilter === 'thinking' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('thinking')}
        >
          Thinking Patterns
        </Button>
        <Button 
          variant={categoryFilter === 'emotional' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('emotional')}
        >
          Emotional
        </Button>
        <Button 
          variant={categoryFilter === 'social' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategoryFilter('social')}
        >
          Social
        </Button>
      </div>

      {/* Cognitive Bias List */}
      <div className="space-y-4">
        {filteredBiases.map(bias => (
          <BiasCard 
            key={bias.id}
            bias={bias}
            isExpanded={expandedBias === bias.id}
            onToggle={() => setExpandedBias(expandedBias === bias.id ? null : bias.id)}
          />
        ))}
      </div>

      {/* Bottom Navigation */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/insights/cbt-triangle')}>
              <Target className="h-4 w-4 mr-2" />
              View CBT Triangle
            </Button>
            <Button variant="outline" onClick={() => navigate('/assessments/results')}>
              <BookOpen className="h-4 w-4 mr-2" />
              Back to Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
