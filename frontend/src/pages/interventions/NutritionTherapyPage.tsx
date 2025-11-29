import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Brain,
  Sparkles,
  Shield,
  Heart,
  Activity,
  Moon,
  Sun,
  Leaf,
  Zap,
  Fish,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  CheckCircle,
  Info,
  ArrowLeft,
  Utensils,
  Clock,
  Apple,
  XCircle
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  GUT_BRAIN_FACTS,
  MENTAL_HEALTH_NUTRIENTS,
  FOOD_CATEGORIES,
  MEAL_PLANS,
  FOODS_TO_AVOID,
  QUICK_NUTRITION_TIPS,
  NutrientInfo,
  FoodCategory,
  MealPlan
} from '@/data/nutritionTherapy'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, Sparkles, Shield, Heart, Activity, Moon, Sun, Leaf, Zap, Fish,
  TrendingUp: Activity, Sunrise: Sun, Palette: Sparkles, Droplet: Heart
}

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', border: 'border-indigo-200' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200' }
}

function GutBrainFactCard({ fact }: { fact: typeof GUT_BRAIN_FACTS[0] }) {
  const Icon = ICON_MAP[fact.icon] || Brain
  return (
    <Card className="h-full">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold mb-2">{fact.title}</h3>
            <p className="text-sm text-muted-foreground">{fact.content}</p>
            {fact.source && (
              <p className="text-xs text-muted-foreground mt-2 italic">Source: {fact.source}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function NutrientCard({ nutrient, onSelect }: { nutrient: NutrientInfo; onSelect: () => void }) {
  const Icon = ICON_MAP[nutrient.icon] || Leaf
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onSelect}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="p-2 rounded-lg bg-green-50">
            <Icon className="h-5 w-5 text-green-600" />
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </div>
        <CardTitle className="text-base mt-2">{nutrient.name}</CardTitle>
        <CardDescription className="line-clamp-2">{nutrient.description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1">
          {nutrient.foodSources.slice(0, 3).map((source, i) => (
            <Badge key={i} variant="secondary" className="text-xs">{source.split('(')[0].trim()}</Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function NutrientDetailView({ nutrient, onBack }: { nutrient: NutrientInfo; onBack: () => void }) {
  const Icon = ICON_MAP[nutrient.icon] || Leaf
  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Nutrients
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-50">
              <Icon className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <CardTitle className="text-xl">{nutrient.name}</CardTitle>
              <CardDescription>{nutrient.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mental Health Benefits */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <Brain className="h-5 w-5 text-primary" />
              Mental Health Benefits
            </h3>
            <ul className="space-y-2">
              {nutrient.mentalHealthBenefits.map((benefit, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
                  <span className="text-muted-foreground">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Food Sources */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <Apple className="h-5 w-5 text-primary" />
              Best Food Sources
            </h3>
            <div className="flex flex-wrap gap-2">
              {nutrient.foodSources.map((source, i) => (
                <Badge key={i} variant="outline" className="bg-green-50">{source}</Badge>
              ))}
            </div>
          </div>

          {/* Daily Recommendation */}
          <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
            <h3 className="font-semibold flex items-center gap-2 mb-2 text-blue-800">
              <Info className="h-5 w-5" />
              Daily Recommendation
            </h3>
            <p className="text-blue-700">{nutrient.dailyRecommendation}</p>
          </div>

          {/* Deficiency Symptoms */}
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              Signs of Deficiency
            </h3>
            <div className="flex flex-wrap gap-2">
              {nutrient.deficiencySymptoms.map((symptom, i) => (
                <Badge key={i} variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                  {symptom}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function FoodCategoryCard({ category }: { category: FoodCategory }) {
  const [expanded, setExpanded] = useState(false)
  const Icon = ICON_MAP[category.icon] || Leaf
  const colors = COLOR_MAP[category.color] || COLOR_MAP.green

  return (
    <Card>
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${colors.bg}`}>
              <Icon className={`h-5 w-5 ${colors.text}`} />
            </div>
            <div>
              <CardTitle className="text-base">{category.name}</CardTitle>
              <CardDescription className="text-sm">{category.description}</CardDescription>
            </div>
          </div>
          <ChevronDown className={`h-5 w-5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="pt-0 space-y-4">
          {/* Foods to Eat */}
          <div>
            <h4 className="font-medium text-sm text-green-700 mb-2 flex items-center gap-1">
              <CheckCircle className="h-4 w-4" /> Foods to Include
            </h4>
            <div className="space-y-3">
              {category.foods.map((food, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50">
                  <p className="font-medium">{food.name}</p>
                  <p className="text-sm text-muted-foreground">{food.benefits.join('. ')}</p>
                  <p className="text-xs text-primary mt-1">Serving: {food.servingSuggestion}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Foods to Avoid */}
          {category.avoidFoods && (
            <div>
              <h4 className="font-medium text-sm text-red-700 mb-2 flex items-center gap-1">
                <XCircle className="h-4 w-4" /> Foods to Limit
              </h4>
              <div className="flex flex-wrap gap-2">
                {category.avoidFoods.map((food, i) => (
                  <Badge key={i} variant="outline" className="bg-red-50 text-red-700 border-red-200">
                    {food}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}

function MealPlanView({ plan }: { plan: MealPlan }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Utensils className="h-5 w-5 text-primary" />
              {plan.name}
            </CardTitle>
            <CardDescription>
              Designed for {plan.targetCondition === 'both' ? 'anxiety and depression' : plan.targetCondition}
            </CardDescription>
          </div>
          <Badge variant="outline" className={
            plan.targetCondition === 'anxiety' ? 'bg-blue-50 text-blue-700' :
            plan.targetCondition === 'depression' ? 'bg-purple-50 text-purple-700' :
            'bg-green-50 text-green-700'
          }>
            {plan.targetCondition}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Meals */}
        <div className="grid gap-4">
          {/* Breakfast */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-2">
              <Sun className="h-4 w-4 text-yellow-500" /> Breakfast Options
            </h4>
            <div className="space-y-2">
              {plan.meals.breakfast.map((meal, i) => (
                <div key={i} className="p-3 rounded-lg bg-yellow-50/50 border border-yellow-100">
                  <p className="font-medium">{meal.name}</p>
                  <p className="text-sm text-muted-foreground">{meal.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{meal.preparationTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lunch */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-2">
              <Sun className="h-4 w-4 text-orange-500" /> Lunch Options
            </h4>
            <div className="space-y-2">
              {plan.meals.lunch.map((meal, i) => (
                <div key={i} className="p-3 rounded-lg bg-orange-50/50 border border-orange-100">
                  <p className="font-medium">{meal.name}</p>
                  <p className="text-sm text-muted-foreground">{meal.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{meal.preparationTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dinner */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-2">
              <Moon className="h-4 w-4 text-indigo-500" /> Dinner Options
            </h4>
            <div className="space-y-2">
              {plan.meals.dinner.map((meal, i) => (
                <div key={i} className="p-3 rounded-lg bg-indigo-50/50 border border-indigo-100">
                  <p className="font-medium">{meal.name}</p>
                  <p className="text-sm text-muted-foreground">{meal.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Clock className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{meal.preparationTime}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Snacks */}
          <div>
            <h4 className="font-medium flex items-center gap-2 mb-2">
              <Apple className="h-4 w-4 text-green-500" /> Healthy Snacks
            </h4>
            <div className="grid sm:grid-cols-3 gap-2">
              {plan.meals.snacks.map((snack, i) => (
                <div key={i} className="p-3 rounded-lg bg-green-50/50 border border-green-100">
                  <p className="font-medium text-sm">{snack.name}</p>
                  <p className="text-xs text-muted-foreground">{snack.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="p-4 rounded-lg bg-green-50 border border-green-200">
          <h4 className="font-medium text-green-800 mb-2">Plan Benefits</h4>
          <ul className="space-y-1">
            {plan.benefits.map((benefit, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-green-700">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>

        {/* Tips */}
        <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
          <h4 className="font-medium text-blue-800 mb-2">Tips for Success</h4>
          <ul className="space-y-1">
            {plan.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-blue-700">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}

export default function NutritionTherapyPage() {
  const [selectedNutrient, setSelectedNutrient] = useState<NutrientInfo | null>(null)

  if (selectedNutrient) {
    return (
      <div className="container mx-auto py-6 max-w-4xl">
        <NutrientDetailView nutrient={selectedNutrient} onBack={() => setSelectedNutrient(null)} />
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link to="/interventions">
            <Button variant="ghost" size="sm" className="mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Interventions
            </Button>
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Utensils className="h-7 w-7 text-primary" />
            Nutrition & Gut-Brain Therapy
          </h1>
          <p className="text-muted-foreground">
            Science-based dietary interventions for anxiety and depression
          </p>
        </div>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-green-100">
              <Brain className="h-8 w-8 text-green-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-green-900">The Gut-Brain Axis</h2>
              <p className="text-green-800 leading-relaxed">
                Your gut and brain are in constant communication through the <strong>vagus nerve</strong>, 
                hormones, and immune signals. This "gut-brain axis" means that what you eat directly 
                affects your mental health. Your gut produces <strong>95% of your serotonin</strong> and 
                houses trillions of bacteria that influence your mood, anxiety levels, and cognitive function.
              </p>
              <p className="text-green-800 leading-relaxed">
                <strong>Key insight:</strong> Research shows that dietary changes can reduce depression 
                symptoms by 30-50% and are as effective as medication for some people. This is not 
                alternative medicine - it's neuroscience.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gut-Brain Facts */}
      <div>
        <h2 className="text-lg font-semibold mb-4">The Science Behind Food & Mood</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GUT_BRAIN_FACTS.slice(0, 3).map(fact => (
            <GutBrainFactCard key={fact.id} fact={fact} />
          ))}
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="nutrients" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="nutrients">Key Nutrients</TabsTrigger>
          <TabsTrigger value="foods">Food Guide</TabsTrigger>
          <TabsTrigger value="mealplans">Meal Plans</TabsTrigger>
          <TabsTrigger value="avoid">Foods to Avoid</TabsTrigger>
        </TabsList>

        {/* Nutrients Tab */}
        <TabsContent value="nutrients" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Essential Nutrients for Mental Health</h2>
            <p className="text-muted-foreground mb-4">
              These nutrients are scientifically proven to support brain function and mental health. 
              Click on any nutrient to learn more.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MENTAL_HEALTH_NUTRIENTS.map(nutrient => (
                <NutrientCard 
                  key={nutrient.id} 
                  nutrient={nutrient} 
                  onSelect={() => setSelectedNutrient(nutrient)} 
                />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Foods Tab */}
        <TabsContent value="foods" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Food Categories for Mental Health</h2>
            <p className="text-muted-foreground mb-4">
              Organize your diet around these evidence-based food categories to support your mental health.
            </p>
            <div className="space-y-4">
              {FOOD_CATEGORIES.map(category => (
                <FoodCategoryCard key={category.id} category={category} />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Meal Plans Tab */}
        <TabsContent value="mealplans" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Sample Meal Plans</h2>
            <p className="text-muted-foreground mb-4">
              Ready-to-use meal plans designed for specific mental health conditions.
            </p>
            <div className="space-y-6">
              {MEAL_PLANS.map(plan => (
                <MealPlanView key={plan.id} plan={plan} />
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Foods to Avoid Tab */}
        <TabsContent value="avoid" className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold mb-2">Foods That Harm Mental Health</h2>
            <p className="text-muted-foreground mb-4">
              These foods can worsen anxiety and depression. Understanding why helps you make better choices.
            </p>
            <div className="space-y-4">
              {FOODS_TO_AVOID.map((item, i) => (
                <Card key={i} className="border-red-100">
                  <CardHeader className="pb-3">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-lg bg-red-50">
                        <XCircle className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <CardTitle className="text-base text-red-800">{item.category}</CardTitle>
                        <CardDescription>{item.reason}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Examples:</p>
                      <div className="flex flex-wrap gap-2">
                        {item.examples.map((ex, j) => (
                          <Badge key={j} variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            {ex}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-green-50 border border-green-200">
                      <p className="text-sm text-green-700">
                        <strong>Better choice:</strong> {item.alternative}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Quick Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Quick Nutrition Tips
          </CardTitle>
          <CardDescription>Simple changes that make a big difference</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {QUICK_NUTRITION_TIPS.map((tip, i) => {
              const Icon = ICON_MAP[tip.icon] || Sparkles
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
                Nutritional therapy is a complement to, not a replacement for, professional mental health treatment. 
                Always consult with a healthcare provider before making significant dietary changes or starting 
                supplements, especially if you are taking medication. Individual responses to dietary changes vary.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
