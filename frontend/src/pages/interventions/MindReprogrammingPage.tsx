import { useState, useEffect, useRef } from 'react'
import { 
  Brain, Eye, MessageCircle, Timer, RefreshCw, Hand, Image,
  ChevronRight, ChevronLeft, Play, Pause, RotateCcw, Check,
  BookOpen, Target, Lightbulb, Award, Calendar, TrendingUp,
  Heart, Star, Zap, Clock, Volume2, Info
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  RAS_EDUCATION,
  INNER_CRITIC_PATTERNS,
  FIVE_SECOND_RULE_STEPS,
  FIVE_SECOND_RULE_SCIENCE,
  HIGH_FIVE_AFFIRMATIONS,
  HIGH_FIVE_HABIT_GUIDE,
  EVIDENCE_COLLECTION_PROMPTS,
  VISUALIZATION_EXERCISES,
  TWENTY_ONE_DAY_CHALLENGE,
  MIND_REPROGRAMMING_CONFIG
} from '@/data/mindReprogramming'

type SectionId = 'overview' | 'ras-awareness' | 'inner-critic' | 'five-second-rule' | 'ras-reprogramming' | 'high-five-habit' | 'visualization' | 'challenge'

const iconMap: Record<string, React.ElementType> = {
  Brain, Eye, MessageCircle, Timer, RefreshCw, Hand, Image,
  Target, Lightbulb, Award, Heart, Star, Zap, BookOpen
}

export default function MindReprogrammingPage() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview')
  const [selectedCriticPattern, setSelectedCriticPattern] = useState<string | null>(null)
  const [selectedVisualization, setSelectedVisualization] = useState<string | null>(null)
  const [challengeDay, setChallengeDay] = useState(1)
  const [completedDays, setCompletedDays] = useState<number[]>([])
  const [evidenceEntries, setEvidenceEntries] = useState<Record<string, string[]>>({})
  const [highFiveStreak, setHighFiveStreak] = useState(0)
  const [todayHighFive, setTodayHighFive] = useState(false)
  
  // 5 Second Rule Timer State
  const [timerActive, setTimerActive] = useState(false)
  const [timerCount, setTimerCount] = useState(5)
  const [timerCompleted, setTimerCompleted] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Affirmation State
  const [currentAffirmation, setCurrentAffirmation] = useState(0)
  const [affirmationCategory, setAffirmationCategory] = useState<string>('all')

  // Load saved progress from localStorage
  useEffect(() => {
    const savedProgress = localStorage.getItem('mindReprogramming_progress')
    if (savedProgress) {
      const progress = JSON.parse(savedProgress)
      setCompletedDays(progress.completedDays || [])
      setChallengeDay(progress.currentDay || 1)
      setHighFiveStreak(progress.highFiveStreak || 0)
      setEvidenceEntries(progress.evidenceEntries || {})
    }
  }, [])

  // Save progress to localStorage
  useEffect(() => {
    const progress = {
      completedDays,
      currentDay: challengeDay,
      highFiveStreak,
      evidenceEntries
    }
    localStorage.setItem('mindReprogramming_progress', JSON.stringify(progress))
  }, [completedDays, challengeDay, highFiveStreak, evidenceEntries])

  // 5 Second Rule Timer Logic
  useEffect(() => {
    if (timerActive && timerCount > 0) {
      timerRef.current = setTimeout(() => {
        setTimerCount(prev => prev - 1)
      }, 1000)
    } else if (timerActive && timerCount === 0) {
      setTimerActive(false)
      setTimerCompleted(true)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [timerActive, timerCount])

  const startTimer = () => {
    setTimerCount(5)
    setTimerCompleted(false)
    setTimerActive(true)
  }

  const resetTimer = () => {
    setTimerActive(false)
    setTimerCount(5)
    setTimerCompleted(false)
  }

  const markDayComplete = (day: number) => {
    if (!completedDays.includes(day)) {
      setCompletedDays([...completedDays, day])
      if (day < 21) {
        setChallengeDay(day + 1)
      }
    }
  }

  const recordHighFive = () => {
    if (!todayHighFive) {
      setTodayHighFive(true)
      setHighFiveStreak(prev => prev + 1)
    }
  }

  const filteredAffirmations = affirmationCategory === 'all' 
    ? HIGH_FIVE_AFFIRMATIONS 
    : HIGH_FIVE_AFFIRMATIONS.filter(a => a.category === affirmationCategory)

  const nextAffirmation = () => {
    setCurrentAffirmation((prev) => (prev + 1) % filteredAffirmations.length)
  }

  const prevAffirmation = () => {
    setCurrentAffirmation((prev) => (prev - 1 + filteredAffirmations.length) % filteredAffirmations.length)
  }

  const renderSectionIcon = (iconName: string, className?: string) => {
    const IconComponent = iconMap[iconName] || Brain
    return <IconComponent className={className || "h-5 w-5"} />
  }

  // ============================================
  // OVERVIEW SECTION
  // ============================================
  const renderOverview = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
          <Brain className="h-8 w-8 text-purple-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {MIND_REPROGRAMMING_CONFIG.moduleName}
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          {MIND_REPROGRAMMING_CONFIG.moduleDescription}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="p-4 text-center">
            <Calendar className="h-6 w-6 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-700">{completedDays.length}/21</div>
            <div className="text-sm text-gray-600">Days Completed</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-white">
          <CardContent className="p-4 text-center">
            <Hand className="h-6 w-6 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-700">{highFiveStreak}</div>
            <div className="text-sm text-gray-600">High 5 Streak</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-700">
              {Object.values(evidenceEntries).flat().length}
            </div>
            <div className="text-sm text-gray-600">Evidence Collected</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="p-4 text-center">
            <Award className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">
              {Math.round((completedDays.length / 21) * 100)}%
            </div>
            <div className="text-sm text-gray-600">Progress</div>
          </CardContent>
        </Card>
      </div>

      {/* Module Sections */}
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Explore the Modules</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MIND_REPROGRAMMING_CONFIG.sections.map((section) => (
          <Card 
            key={section.id}
            className="cursor-pointer hover:shadow-lg transition-all hover:border-purple-300"
            onClick={() => setActiveSection(section.id as SectionId)}
          >
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-purple-100">
                  {renderSectionIcon(section.icon, "h-6 w-6 text-purple-600")}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{section.name}</h3>
                  <p className="text-sm text-gray-600">{section.description}</p>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        ))}
        
        {/* 21-Day Challenge Card */}
        <Card 
          className="cursor-pointer hover:shadow-lg transition-all hover:border-purple-300 bg-gradient-to-br from-purple-50 to-white"
          onClick={() => setActiveSection('challenge')}
        >
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-lg bg-purple-600">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">21-Day Challenge</h3>
                <p className="text-sm text-gray-600">Complete daily tasks to rewire your brain</p>
                <div className="mt-2">
                  <Progress value={(completedDays.length / 21) * 100} className="h-2" />
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Science References */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Scientific Foundation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-gray-600">
            {MIND_REPROGRAMMING_CONFIG.scienceReferences.map((ref, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-purple-600">•</span>
                {ref}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )

  // ============================================
  // RAS AWARENESS SECTION
  // ============================================
  const renderRASAwareness = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setActiveSection('overview')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">RAS Awareness</h1>
          <p className="text-gray-600">Understand how your brain filters reality</p>
        </div>
      </div>

      <div className="space-y-6">
        {RAS_EDUCATION.map((content, index) => (
          <Card key={content.id} className="overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-white">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <Brain className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <Badge variant="outline" className="mb-1">Lesson {index + 1}</Badge>
                  <CardTitle className="text-lg">{content.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-gray-700 mb-4">{content.description}</p>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-yellow-500" />
                  Key Points
                </h4>
                <ul className="space-y-2">
                  {content.keyPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {content.example && (
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                  <h4 className="font-semibold text-purple-900 mb-1 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Example: {content.example.title}
                  </h4>
                  <p className="text-sm text-purple-800">{content.example.description}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  // ============================================
  // INNER CRITIC SECTION
  // ============================================
  const renderInnerCritic = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setActiveSection('overview')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inner Critic Identification</h1>
          <p className="text-gray-600">Recognize and reframe negative self-talk patterns</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {INNER_CRITIC_PATTERNS.map((pattern) => (
          <Card 
            key={pattern.id}
            className={`cursor-pointer transition-all ${
              selectedCriticPattern === pattern.id 
                ? 'ring-2 ring-purple-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedCriticPattern(
              selectedCriticPattern === pattern.id ? null : pattern.id
            )}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-100">
                  <MessageCircle className="h-5 w-5 text-red-600" />
                </div>
                <CardTitle className="text-lg">{pattern.name}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-3">{pattern.description}</p>
              
              {selectedCriticPattern === pattern.id && (
                <div className="space-y-4 mt-4 pt-4 border-t">
                  <div>
                    <h4 className="font-semibold text-red-700 mb-2">What it sounds like:</h4>
                    <ul className="space-y-1">
                      {pattern.examples.map((example, i) => (
                        <li key={i} className="text-sm text-gray-600 italic">
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-green-700 mb-2">How to reframe:</h4>
                    <ul className="space-y-1">
                      {pattern.reframingStrategies.map((strategy, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {strategy}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  // ============================================
  // 5 SECOND RULE SECTION
  // ============================================
  const renderFiveSecondRule = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setActiveSection('overview')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">The 5 Second Rule</h1>
          <p className="text-gray-600">Break through hesitation and take action</p>
        </div>
      </div>

      {/* Interactive Timer */}
      <Card className="bg-gradient-to-br from-orange-50 to-white border-orange-200">
        <CardContent className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-4">Practice the Countdown</h2>
          
          <div className={`text-8xl font-bold mb-6 transition-all ${
            timerActive ? 'text-orange-600 animate-pulse' : 
            timerCompleted ? 'text-green-600' : 'text-gray-400'
          }`}>
            {timerCompleted ? 'GO!' : timerCount}
          </div>
          
          <div className="flex justify-center gap-4">
            {!timerActive && !timerCompleted && (
              <Button onClick={startTimer} size="lg" className="bg-orange-600 hover:bg-orange-700">
                <Play className="h-5 w-5 mr-2" /> Start Countdown
              </Button>
            )}
            {timerActive && (
              <Button onClick={() => setTimerActive(false)} size="lg" variant="outline">
                <Pause className="h-5 w-5 mr-2" /> Pause
              </Button>
            )}
            {(timerCompleted || timerCount < 5) && (
              <Button onClick={resetTimer} size="lg" variant="outline">
                <RotateCcw className="h-5 w-5 mr-2" /> Reset
              </Button>
            )}
          </div>
          
          {timerCompleted && (
            <div className="mt-6 p-4 bg-green-100 rounded-lg">
              <p className="text-green-800 font-semibold">
                Now MOVE! Take physical action immediately!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Steps */}
      <div className="grid md:grid-cols-5 gap-4">
        {FIVE_SECOND_RULE_STEPS.map((step) => (
          <Card key={step.id} className="relative">
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold">
              {step.step}
            </div>
            <CardContent className="pt-6 pb-4">
              <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-sm text-gray-600 mb-3">{step.description}</p>
              <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded">
                💡 {step.tip}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Science Behind It */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            {FIVE_SECOND_RULE_SCIENCE.title}
          </CardTitle>
          <CardDescription>{FIVE_SECOND_RULE_SCIENCE.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {FIVE_SECOND_RULE_SCIENCE.mechanisms.map((mechanism, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="p-2 rounded-lg bg-orange-100">
                  <Zap className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{mechanism.name}</h4>
                  <p className="text-sm text-gray-600">{mechanism.description}</p>
                </div>
              </div>
            ))}
          </div>
          
          <h4 className="font-semibold text-gray-900 mb-3">When to Use It:</h4>
          <div className="flex flex-wrap gap-2">
            {FIVE_SECOND_RULE_SCIENCE.useCases.map((useCase, index) => (
              <Badge key={index} variant="outline" className="bg-white">
                {useCase}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  // ============================================
  // RAS REPROGRAMMING SECTION
  // ============================================
  const renderRASReprogramming = () => {
    const [newEvidence, setNewEvidence] = useState('')
    const [selectedPrompt, setSelectedPrompt] = useState(EVIDENCE_COLLECTION_PROMPTS[0])

    const addEvidence = () => {
      if (newEvidence.trim()) {
        setEvidenceEntries(prev => ({
          ...prev,
          [selectedPrompt.id]: [...(prev[selectedPrompt.id] || []), newEvidence.trim()]
        }))
        setNewEvidence('')
      }
    }

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => setActiveSection('overview')}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">RAS Reprogramming</h1>
            <p className="text-gray-600">Train your brain to find what you want</p>
          </div>
        </div>

        {/* Evidence Collection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Evidence Collection Journal
            </CardTitle>
            <CardDescription>
              Actively collect evidence that supports positive beliefs to reprogram your RAS
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={EVIDENCE_COLLECTION_PROMPTS[0].id} className="w-full">
              <TabsList className="flex flex-wrap h-auto gap-2 bg-transparent">
                {EVIDENCE_COLLECTION_PROMPTS.map((prompt) => (
                  <TabsTrigger 
                    key={prompt.id} 
                    value={prompt.id}
                    onClick={() => setSelectedPrompt(prompt)}
                    className="data-[state=active]:bg-purple-100 data-[state=active]:text-purple-700"
                  >
                    {prompt.category}
                  </TabsTrigger>
                ))}
              </TabsList>
              
              {EVIDENCE_COLLECTION_PROMPTS.map((prompt) => (
                <TabsContent key={prompt.id} value={prompt.id} className="mt-4">
                  <div className="bg-purple-50 p-4 rounded-lg mb-4">
                    <h4 className="font-semibold text-purple-900 mb-2">{prompt.prompt}</h4>
                    <div className="flex flex-wrap gap-2">
                      {prompt.examples.map((example, i) => (
                        <Badge key={i} variant="outline" className="bg-white text-xs">
                          {example}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mb-4">
                    <input
                      type="text"
                      value={newEvidence}
                      onChange={(e) => setNewEvidence(e.target.value)}
                      placeholder="Add your evidence..."
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      onKeyPress={(e) => e.key === 'Enter' && addEvidence()}
                    />
                    <Button onClick={addEvidence} className="bg-purple-600 hover:bg-purple-700">
                      Add
                    </Button>
                  </div>
                  
                  {evidenceEntries[prompt.id]?.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-gray-700">Your Evidence:</h4>
                      {evidenceEntries[prompt.id].map((entry, i) => (
                        <div key={i} className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
                          <Check className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-gray-700">{entry}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="bg-gradient-to-br from-green-50 to-white">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-green-700">
                {Object.values(evidenceEntries).flat().length}
              </div>
              <div className="text-sm text-gray-600">Total Evidence Collected</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-purple-700">
                {Object.keys(evidenceEntries).filter(k => evidenceEntries[k]?.length > 0).length}
              </div>
              <div className="text-sm text-gray-600">Categories Active</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-white">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold text-blue-700">
                {Math.max(...Object.values(evidenceEntries).map(e => e?.length || 0), 0)}
              </div>
              <div className="text-sm text-gray-600">Most in One Category</div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ============================================
  // HIGH 5 HABIT SECTION
  // ============================================
  const renderHighFiveHabit = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setActiveSection('overview')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">The High 5 Habit</h1>
          <p className="text-gray-600">Build self-encouragement through daily ritual</p>
        </div>
      </div>

      {/* Daily High 5 Tracker */}
      <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-200">
        <CardContent className="p-8 text-center">
          <Hand className="h-16 w-16 text-orange-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {todayHighFive ? "You've High-Fived Today! 🎉" : "Give Yourself a High 5!"}
          </h2>
          <p className="text-gray-600 mb-4">
            Current Streak: <span className="font-bold text-orange-600">{highFiveStreak} days</span>
          </p>
          
          {!todayHighFive ? (
            <Button 
              onClick={recordHighFive} 
              size="lg" 
              className="bg-orange-600 hover:bg-orange-700"
            >
              <Hand className="h-5 w-5 mr-2" /> I Did My High 5 Today!
            </Button>
          ) : (
            <div className="p-4 bg-green-100 rounded-lg inline-block">
              <Check className="h-6 w-6 text-green-600 mx-auto" />
              <p className="text-green-800 font-semibold mt-1">Completed!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* How-To Guide */}
      <Card>
        <CardHeader>
          <CardTitle>{HIGH_FIVE_HABIT_GUIDE.title}</CardTitle>
          <CardDescription>{HIGH_FIVE_HABIT_GUIDE.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 mb-4">{HIGH_FIVE_HABIT_GUIDE.description}</p>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">The Steps:</h4>
              <ol className="space-y-2">
                {HIGH_FIVE_HABIT_GUIDE.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-gray-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">The Science:</h4>
              <ul className="space-y-2">
                {HIGH_FIVE_HABIT_GUIDE.science.map((point, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <Brain className="h-4 w-4 text-purple-500 mt-0.5 flex-shrink-0" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affirmations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-5 w-5" />
            Daily Affirmations
          </CardTitle>
          <CardDescription>Pair your High 5 with a powerful affirmation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            <Button 
              variant={affirmationCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => { setAffirmationCategory('all'); setCurrentAffirmation(0) }}
            >
              All
            </Button>
            {['self-worth', 'capability', 'resilience', 'growth', 'peace'].map((cat) => (
              <Button 
                key={cat}
                variant={affirmationCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setAffirmationCategory(cat); setCurrentAffirmation(0) }}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1).replace('-', ' ')}
              </Button>
            ))}
          </div>
          
          {filteredAffirmations.length > 0 && (
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-lg text-center">
              <p className="text-xl font-semibold text-purple-900 mb-2">
                "{filteredAffirmations[currentAffirmation]?.affirmation}"
              </p>
              <p className="text-sm text-gray-600 mb-4">
                {filteredAffirmations[currentAffirmation]?.explanation}
              </p>
              <div className="flex justify-center gap-4">
                <Button variant="outline" size="sm" onClick={prevAffirmation}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm text-gray-500 py-2">
                  {currentAffirmation + 1} / {filteredAffirmations.length}
                </span>
                <Button variant="outline" size="sm" onClick={nextAffirmation}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  // ============================================
  // VISUALIZATION SECTION
  // ============================================
  const renderVisualization = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" onClick={() => setActiveSection('overview')}>
          <ChevronLeft className="h-4 w-4 mr-1" /> Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Visualization Practice</h1>
          <p className="text-gray-600">Use mental imagery to prime your brain for success</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {VISUALIZATION_EXERCISES.map((exercise) => (
          <Card 
            key={exercise.id}
            className={`cursor-pointer transition-all ${
              selectedVisualization === exercise.id 
                ? 'ring-2 ring-purple-500 shadow-lg' 
                : 'hover:shadow-md'
            }`}
            onClick={() => setSelectedVisualization(
              selectedVisualization === exercise.id ? null : exercise.id
            )}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <Image className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{exercise.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <span className="text-sm text-gray-500">{exercise.duration}</span>
                      {exercise.audioGuide && (
                        <Badge variant="outline" className="text-xs">
                          <Volume2 className="h-3 w-3 mr-1" /> Audio
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-3">{exercise.description}</p>
              
              {selectedVisualization === exercise.id && (
                <div className="space-y-4 mt-4 pt-4 border-t">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Steps:</h4>
                    <ol className="space-y-2">
                      {exercise.steps.map((step, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Benefits:</h4>
                    <ul className="space-y-1">
                      {exercise.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <Play className="h-4 w-4 mr-2" /> Start Exercise
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  // ============================================
  // 21-DAY CHALLENGE SECTION
  // ============================================
  const renderChallenge = () => {
    const currentChallenge = TWENTY_ONE_DAY_CHALLENGE.find(c => c.day === challengeDay)
    
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => setActiveSection('overview')}>
            <ChevronLeft className="h-4 w-4 mr-1" /> Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">21-Day Mind Reprogramming Challenge</h1>
            <p className="text-gray-600">Daily tasks to rewire your brain</p>
          </div>
        </div>

        {/* Progress Overview */}
        <Card className="bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Your Progress</h2>
                <p className="text-gray-600">{completedDays.length} of 21 days completed</p>
              </div>
              <div className="text-3xl font-bold text-purple-600">
                {Math.round((completedDays.length / 21) * 100)}%
              </div>
            </div>
            <Progress value={(completedDays.length / 21) * 100} className="h-3" />
            
            {/* Day Indicators */}
            <div className="flex flex-wrap gap-2 mt-4">
              {TWENTY_ONE_DAY_CHALLENGE.map((day) => (
                <button
                  key={day.day}
                  onClick={() => setChallengeDay(day.day)}
                  className={`w-8 h-8 rounded-full text-sm font-semibold transition-all ${
                    completedDays.includes(day.day)
                      ? 'bg-green-500 text-white'
                      : day.day === challengeDay
                      ? 'bg-purple-600 text-white ring-2 ring-purple-300'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {day.day}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Current Day */}
        {currentChallenge && (
          <Card className="border-2 border-purple-200">
            <CardHeader className="bg-gradient-to-r from-purple-100 to-white">
              <div className="flex items-center justify-between">
                <div>
                  <Badge className="bg-purple-600 mb-2">Day {currentChallenge.day}</Badge>
                  <CardTitle className="text-xl">{currentChallenge.title}</CardTitle>
                </div>
                {completedDays.includes(currentChallenge.day) && (
                  <div className="p-2 rounded-full bg-green-100">
                    <Check className="h-6 w-6 text-green-600" />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <p className="text-gray-700">{currentChallenge.description}</p>
              
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-semibold text-purple-900 mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" /> Today's Task
                </h4>
                <p className="text-gray-700">{currentChallenge.task}</p>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" /> Reflection Question
                </h4>
                <p className="text-gray-700">{currentChallenge.reflection}</p>
              </div>
              
              {!completedDays.includes(currentChallenge.day) && (
                <Button 
                  onClick={() => markDayComplete(currentChallenge.day)}
                  className="w-full bg-green-600 hover:bg-green-700"
                  size="lg"
                >
                  <Check className="h-5 w-5 mr-2" /> Mark Day {currentChallenge.day} Complete
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Week Overview */}
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map((week) => {
            const weekDays = TWENTY_ONE_DAY_CHALLENGE.filter(
              d => d.day > (week - 1) * 7 && d.day <= week * 7
            )
            const completedInWeek = weekDays.filter(d => completedDays.includes(d.day)).length
            
            return (
              <Card key={week}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    Week {week}: {week === 1 ? 'Awareness' : week === 2 ? 'Practice' : 'Integration'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Progress value={(completedInWeek / 7) * 100} className="h-2 mb-2" />
                  <p className="text-sm text-gray-600">{completedInWeek}/7 days completed</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {activeSection === 'overview' && renderOverview()}
      {activeSection === 'ras-awareness' && renderRASAwareness()}
      {activeSection === 'inner-critic' && renderInnerCritic()}
      {activeSection === 'five-second-rule' && renderFiveSecondRule()}
      {activeSection === 'ras-reprogramming' && renderRASReprogramming()}
      {activeSection === 'high-five-habit' && renderHighFiveHabit()}
      {activeSection === 'visualization' && renderVisualization()}
      {activeSection === 'challenge' && renderChallenge()}
    </div>
  )
}
