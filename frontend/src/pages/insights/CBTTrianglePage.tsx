import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Brain, 
  Heart, 
  Activity,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CBT_SCENARIOS, CBTScenario } from '@/data/cbtScenarios'
import { COGNITIVE_BIASES } from '@/data/cognitiveBiases'

// CBT Triangle Visualization Component
function CBTTriangleVisual({ isHealthy }: { isHealthy: boolean }) {
  return (
    <div className="relative w-full max-w-md mx-auto py-8">
      {/* Triangle SVG */}
      <svg viewBox="0 0 300 260" className="w-full h-auto">
        {/* Triangle border */}
        <polygon 
          points="150,20 280,240 20,240" 
          fill="none" 
          stroke={isHealthy ? '#22c55e' : '#ef4444'} 
          strokeWidth="3"
          className="transition-colors duration-300"
        />
        
        {/* Arrow markers */}
        <defs>
          <marker id={`arrow-${isHealthy ? 'green' : 'red'}`} markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
            <path d="M0,0 L0,6 L9,3 z" fill={isHealthy ? '#22c55e' : '#ef4444'} />
          </marker>
        </defs>
        
        {/* Thoughts -> Feelings */}
        <path 
          d="M 170 60 Q 220 120 230 180" 
          fill="none" 
          stroke={isHealthy ? '#22c55e' : '#ef4444'} 
          strokeWidth="2"
          markerEnd={`url(#arrow-${isHealthy ? 'green' : 'red'})`}
          strokeDasharray="5,5"
        />
        
        {/* Feelings -> Behaviors */}
        <path 
          d="M 200 220 Q 150 230 100 220" 
          fill="none" 
          stroke={isHealthy ? '#22c55e' : '#ef4444'} 
          strokeWidth="2"
          markerEnd={`url(#arrow-${isHealthy ? 'green' : 'red'})`}
          strokeDasharray="5,5"
        />
        
        {/* Behaviors -> Thoughts */}
        <path 
          d="M 70 180 Q 80 120 130 60" 
          fill="none" 
          stroke={isHealthy ? '#22c55e' : '#ef4444'} 
          strokeWidth="2"
          markerEnd={`url(#arrow-${isHealthy ? 'green' : 'red'})`}
          strokeDasharray="5,5"
        />
      </svg>
      
      {/* Thoughts node - top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 text-center">
        <div className={`p-2 rounded-full ${isHealthy ? 'bg-green-100' : 'bg-red-100'} inline-block mb-1`}>
          <Brain className={`h-6 w-6 ${isHealthy ? 'text-green-600' : 'text-red-600'}`} />
        </div>
        <p className={`text-sm font-semibold ${isHealthy ? 'text-green-700' : 'text-red-700'}`}>Thoughts</p>
      </div>
      
      {/* Feelings node - bottom right */}
      <div className="absolute bottom-4 right-0 w-32 text-center">
        <div className={`p-2 rounded-full ${isHealthy ? 'bg-green-100' : 'bg-red-100'} inline-block mb-1`}>
          <Heart className={`h-6 w-6 ${isHealthy ? 'text-green-600' : 'text-red-600'}`} />
        </div>
        <p className={`text-sm font-semibold ${isHealthy ? 'text-green-700' : 'text-red-700'}`}>Feelings</p>
      </div>
      
      {/* Behaviors node - bottom left */}
      <div className="absolute bottom-4 left-0 w-32 text-center">
        <div className={`p-2 rounded-full ${isHealthy ? 'bg-green-100' : 'bg-red-100'} inline-block mb-1`}>
          <Activity className={`h-6 w-6 ${isHealthy ? 'text-green-600' : 'text-red-600'}`} />
        </div>
        <p className={`text-sm font-semibold ${isHealthy ? 'text-green-700' : 'text-red-700'}`}>Behaviors</p>
      </div>
    </div>
  )
}

// Scenario Detail Component
function ScenarioDetail({ scenario, isExpanded, onToggle }: {
  scenario: CBTScenario
  isExpanded: boolean
  onToggle: () => void
}) {
  const [showHealthy, setShowHealthy] = useState(false)
  
  const relatedBiasNames = scenario.relatedBiases
    .map(id => COGNITIVE_BIASES.find(b => b.id === id)?.name)
    .filter(Boolean)

  const conditionLabels = {
    anxiety: { label: 'Anxiety Related', color: 'bg-yellow-100 text-yellow-800' },
    depression: { label: 'Depression Related', color: 'bg-blue-100 text-blue-800' },
    stress: { label: 'Stress Related', color: 'bg-orange-100 text-orange-800' }
  }

  const currentPattern = showHealthy ? scenario.healthyPattern : scenario.unhealthyPattern

  return (
    <Card className={`transition-all duration-200 ${isExpanded ? 'ring-2 ring-primary' : ''}`}>
      <CardHeader 
        className="cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${conditionLabels[scenario.condition].color}`}>
                {conditionLabels[scenario.condition].label}
              </span>
            </div>
            <CardTitle className="text-lg">Trigger: {scenario.trigger}</CardTitle>
            <CardDescription className="text-sm mt-1">{scenario.trigger}</CardDescription>
          </div>
          <Button variant="ghost" size="icon">
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0 space-y-6">
          {/* Mode Toggle */}
          <div className="flex justify-center gap-2">
            <Button 
              variant={!showHealthy ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowHealthy(false)}
              className={!showHealthy ? 'bg-red-600 hover:bg-red-700' : ''}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Unhealthy Pattern
            </Button>
            <Button 
              variant={showHealthy ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowHealthy(true)}
              className={showHealthy ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              Healthy Pattern
            </Button>
          </div>

          {/* CBT Triangle Visualization */}
          <CBTTriangleVisual isHealthy={showHealthy} />

          {/* Detailed Content */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* Thoughts */}
            <div className={`p-4 rounded-lg ${showHealthy ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center gap-2 mb-3">
                <Brain className={`h-5 w-5 ${showHealthy ? 'text-green-600' : 'text-red-600'}`} />
                <h4 className={`font-semibold ${showHealthy ? 'text-green-800' : 'text-red-800'}`}>Thoughts</h4>
              </div>
              <ul className="space-y-2">
                {currentPattern.thoughts.map((thought, i) => (
                  <li key={i} className={`text-sm ${showHealthy ? 'text-green-700' : 'text-red-700'}`}>
                    • "{thought}"
                  </li>
                ))}
              </ul>
            </div>

            {/* Feelings */}
            <div className={`p-4 rounded-lg ${showHealthy ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center gap-2 mb-3">
                <Heart className={`h-5 w-5 ${showHealthy ? 'text-green-600' : 'text-red-600'}`} />
                <h4 className={`font-semibold ${showHealthy ? 'text-green-800' : 'text-red-800'}`}>Feelings</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentPattern.feelings.map((feeling, i) => (
                  <span 
                    key={i} 
                    className={`px-2 py-1 rounded-full text-xs ${showHealthy ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}
                  >
                    {feeling}
                  </span>
                ))}
              </div>
            </div>

            {/* Behaviors */}
            <div className={`p-4 rounded-lg ${showHealthy ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
              <div className="flex items-center gap-2 mb-3">
                <Activity className={`h-5 w-5 ${showHealthy ? 'text-green-600' : 'text-red-600'}`} />
                <h4 className={`font-semibold ${showHealthy ? 'text-green-800' : 'text-red-800'}`}>Behaviors</h4>
              </div>
              <ul className="space-y-2">
                {currentPattern.behaviors.map((behavior, i) => (
                  <li key={i} className={`text-sm ${showHealthy ? 'text-green-700' : 'text-red-700'}`}>
                    • {behavior}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Related Cognitive Biases */}
          {relatedBiasNames.length > 0 && (
            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-semibold text-purple-800 mb-2 flex items-center gap-2">
                <Lightbulb className="h-4 w-4" />
                Related Cognitive Biases
              </h4>
              <div className="flex flex-wrap gap-2">
                {relatedBiasNames.map((name, i) => (
                  <span key={i} className="px-3 py-1 bg-purple-200 text-purple-800 rounded-full text-sm">
                    {name}
                  </span>
                ))}
              </div>
              <p className="text-sm text-purple-700 mt-2">
                Understanding these cognitive biases can help you identify unhealthy thinking patterns and learn to think in healthier ways.
              </p>
            </div>
          )}

          {/* Transformation Tips */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
              <RefreshCw className="h-4 w-4" />
              How to Transform from Unhealthy to Healthy Patterns?
            </h4>
            <ol className="space-y-2 text-sm text-blue-700">
              <li><strong>1. Awareness:</strong> Notice when you're experiencing an unhealthy thought-feeling-behavior cycle</li>
              <li><strong>2. Pause:</strong> Take a deep breath and give yourself some time and space</li>
              <li><strong>3. Challenge:</strong> Question your automatic thoughts and look for evidence</li>
              <li><strong>4. Reframe:</strong> Replace with more balanced, realistic thoughts</li>
              <li><strong>5. Act:</strong> Choose a healthier behavioral response</li>
            </ol>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

export default function CBTTrianglePage() {
  const navigate = useNavigate()
  const [expandedScenario, setExpandedScenario] = useState<string | null>(CBT_SCENARIOS[0]?.id || null)

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">CBT Triangle</h1>
          <p className="text-muted-foreground">Understanding the interaction between thoughts, feelings, and behaviors</p>
        </div>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-r from-indigo-50 to-pink-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-indigo-900">What is the CBT Triangle?</h2>
            <p className="text-indigo-800 leading-relaxed">
              The core concept of Cognitive Behavioral Therapy (CBT) is the interconnected relationship between 
              <strong> Thoughts</strong>, <strong>Feelings</strong>, and <strong>Behaviors</strong>.
            </p>
            
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div className="p-4 bg-white/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Brain className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-semibold text-indigo-800">Thoughts</h3>
                </div>
                <p className="text-sm text-indigo-700">
                  Our interpretation of events. The same event can lead to different emotional reactions depending on how we think about it.
                </p>
              </div>
              
              <div className="p-4 bg-white/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="h-5 w-5 text-pink-600" />
                  <h3 className="font-semibold text-pink-800">Feelings</h3>
                </div>
                <p className="text-sm text-pink-700">
                  Our emotional state. Emotions influence our thinking patterns and behavioral choices.
                </p>
              </div>
              
              <div className="p-4 bg-white/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="h-5 w-5 text-green-600" />
                  <h3 className="font-semibold text-green-800">Behaviors</h3>
                </div>
                <p className="text-sm text-green-700">
                  Our actions and reactions. Behaviors create new situations that affect our thoughts and feelings.
                </p>
              </div>
            </div>

            <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 mt-4">
              <p className="text-yellow-800">
                <strong>Key Insight:</strong> These three elements form a cycle. Negative thoughts lead to negative emotions, 
                negative emotions lead to avoidance or unhealthy behaviors, and these behaviors reinforce negative thoughts.
                <strong> The good news:</strong> Changing any one element can break this vicious cycle!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Scenario List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Common Scenario Analysis</h2>
        <p className="text-muted-foreground mb-4">
          Click to view the comparison between unhealthy and healthy response patterns for each scenario, and learn how to transform your thinking.
        </p>
        <div className="space-y-4">
          {CBT_SCENARIOS.map(scenario => (
            <ScenarioDetail 
              key={scenario.id}
              scenario={scenario}
              isExpanded={expandedScenario === scenario.id}
              onToggle={() => setExpandedScenario(expandedScenario === scenario.id ? null : scenario.id)}
            />
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <Card className="bg-muted/50">
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/insights/cognitive-bias')}>
              <Brain className="h-4 w-4 mr-2" />
              View Cognitive Bias Analysis
            </Button>
            <Button variant="outline" onClick={() => navigate('/interventions')}>
              <ArrowRight className="h-4 w-4 mr-2" />
              Start CBT Exercises
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
