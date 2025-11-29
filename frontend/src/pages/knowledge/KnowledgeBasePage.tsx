import { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  Brain, 
  Sparkles, 
  Lightbulb, 
  HeartPulse,
  Clock,
  BookOpen,
  ChevronRight,
  Search,
  GraduationCap
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  KNOWLEDGE_CATEGORIES, 
  KNOWLEDGE_ARTICLES, 
  getArticlesByCategory,
  KnowledgeCategory,
  KnowledgeArticle 
} from '@/data/knowledgeBase'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain, Sparkles, Lightbulb, HeartPulse
}

const COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-600', border: 'border-pink-200' }
}

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800'
}

function CategoryCard({ category, articleCount, onClick, isSelected }: {
  category: KnowledgeCategory
  articleCount: number
  onClick: () => void
  isSelected: boolean
}) {
  const Icon = ICON_MAP[category.icon] || Brain
  const colors = COLOR_MAP[category.color] || COLOR_MAP.purple

  return (
    <Card 
      className={`cursor-pointer transition-all hover:shadow-md ${isSelected ? `ring-2 ring-primary ${colors.bg}` : ''}`}
      onClick={onClick}
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-lg ${colors.bg}`}>
            <Icon className={`h-6 w-6 ${colors.text}`} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">{category.name}</h3>
            <p className="text-sm text-muted-foreground mt-1">{category.description}</p>
            <p className="text-xs text-muted-foreground mt-2">{articleCount} articles</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ArticleCard({ article }: { article: KnowledgeArticle }) {
  const category = KNOWLEDGE_CATEGORIES.find(c => c.id === article.categoryId)
  const colors = category ? COLOR_MAP[category.color] : COLOR_MAP.purple

  return (
    <Link to={`/knowledge/${article.id}`}>
      <Card className="h-full hover:shadow-md transition-all hover:border-primary/50">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <CardTitle className="text-lg leading-tight">{article.title}</CardTitle>
              <CardDescription className="mt-1">{article.subtitle}</CardDescription>
            </div>
            <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{article.summary}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={DIFFICULTY_COLORS[article.difficulty]}>
                <GraduationCap className="h-3 w-3 mr-1" />
                {article.difficulty}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {article.readingTime} min
              </span>
            </div>
            <Badge variant="outline" className={`${colors.bg} ${colors.text} ${colors.border}`}>
              {category?.name}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function KnowledgeBasePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const filteredArticles = KNOWLEDGE_ARTICLES.filter(article => {
    const matchesCategory = !selectedCategory || article.categoryId === selectedCategory
    const matchesSearch = !searchQuery || 
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="h-7 w-7 text-primary" />
          Mental Health Knowledge Base
        </h1>
        <p className="text-muted-foreground mt-1">
          Science-based articles to help you understand your brain and mental health
        </p>
      </div>

      {/* Introduction Card */}
      <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-indigo-100">
              <Brain className="h-8 w-8 text-indigo-600" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-indigo-900">Your Brain Can Change</h2>
              <p className="text-indigo-800 leading-relaxed">
                Modern neuroscience has proven that your brain is not fixed - it can rewire itself throughout 
                your entire life. This is called <strong>neuroplasticity</strong>. Understanding the science 
                behind mental health empowers you to take an active role in your recovery.
              </p>
              <p className="text-indigo-800 leading-relaxed">
                <strong>Key insight:</strong> Mental health conditions are not character flaws - they are 
                brain states that can be changed through evidence-based treatments. Recovery is not just 
                possible, it is the expected outcome.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search articles by topic, keyword, or tag..."
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-lg font-semibold mb-3">Browse by Topic</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KNOWLEDGE_CATEGORIES.map(category => (
            <CategoryCard
              key={category.id}
              category={category}
              articleCount={getArticlesByCategory(category.id).length}
              onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
              isSelected={selectedCategory === category.id}
            />
          ))}
        </div>
        {selectedCategory && (
          <Button 
            variant="ghost" 
            size="sm" 
            className="mt-2"
            onClick={() => setSelectedCategory(null)}
          >
            Clear filter
          </Button>
        )}
      </div>

      {/* Articles */}
      <div>
        <h2 className="text-lg font-semibold mb-3">
          {selectedCategory 
            ? `${KNOWLEDGE_CATEGORIES.find(c => c.id === selectedCategory)?.name} Articles`
            : 'All Articles'
          }
          <span className="text-muted-foreground font-normal ml-2">({filteredArticles.length})</span>
        </h2>
        
        {filteredArticles.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredArticles.map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        ) : (
          <Card className="bg-muted/50">
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No articles found matching your search.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
