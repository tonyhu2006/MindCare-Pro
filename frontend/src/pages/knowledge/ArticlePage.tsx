import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft, 
  Clock, 
  GraduationCap, 
  Tag,
  BookOpen,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Info,
  Quote,
  ChevronRight
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  getArticleById, 
  getRelatedArticles,
  KNOWLEDGE_CATEGORIES,
  ArticleSection
} from '@/data/knowledgeBase'

const DIFFICULTY_COLORS = {
  beginner: 'bg-green-100 text-green-800',
  intermediate: 'bg-yellow-100 text-yellow-800',
  advanced: 'bg-red-100 text-red-800'
}

const CALLOUT_STYLES = {
  info: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', icon: Info },
  success: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', icon: CheckCircle },
  warning: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', icon: AlertTriangle },
  tip: { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', icon: Lightbulb }
}

function RenderSection({ section }: { section: ArticleSection }) {
  switch (section.type) {
    case 'heading':
      return <h2 className="text-xl font-semibold mt-8 mb-4">{section.content}</h2>
    
    case 'paragraph':
      return <p className="text-muted-foreground leading-relaxed mb-4">{section.content}</p>
    
    case 'list':
      return (
        <div className="mb-4">
          {section.content && <p className="font-medium mb-2">{section.content}</p>}
          <ul className="space-y-2 ml-4">
            {section.items?.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )
    
    case 'quote':
      return (
        <blockquote className="border-l-4 border-primary pl-4 py-2 my-6 bg-muted/30 rounded-r-lg">
          <div className="flex items-start gap-2">
            <Quote className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
            <p className="italic text-muted-foreground">{section.content}</p>
          </div>
        </blockquote>
      )
    
    case 'callout':
      const style = CALLOUT_STYLES[section.variant || 'info']
      const Icon = style.icon
      return (
        <div className={`${style.bg} ${style.border} border rounded-lg p-4 my-4`}>
          <div className="flex items-start gap-3">
            <Icon className={`h-5 w-5 ${style.text} flex-shrink-0 mt-0.5`} />
            <p className={style.text}>{section.content}</p>
          </div>
        </div>
      )
    
    default:
      return null
  }
}

export default function ArticlePage() {
  const { articleId } = useParams<{ articleId: string }>()
  const navigate = useNavigate()
  
  const article = articleId ? getArticleById(articleId) : undefined
  const relatedArticles = articleId ? getRelatedArticles(articleId) : []
  const category = article ? KNOWLEDGE_CATEGORIES.find(c => c.id === article.categoryId) : undefined

  if (!article) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">Article not found.</p>
            <Button className="mt-4" onClick={() => navigate('/knowledge')}>
              Back to Knowledge Base
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 max-w-4xl">
      {/* Back Button */}
      <Button variant="ghost" className="mb-4" onClick={() => navigate('/knowledge')}>
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Knowledge Base
      </Button>

      {/* Article Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="outline" className={DIFFICULTY_COLORS[article.difficulty]}>
              <GraduationCap className="h-3 w-3 mr-1" />
              {article.difficulty}
            </Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {article.readingTime} min read
            </span>
            {category && (
              <Badge variant="outline">
                <BookOpen className="h-3 w-3 mr-1" />
                {category.name}
              </Badge>
            )}
          </div>
          <CardTitle className="text-2xl">{article.title}</CardTitle>
          <p className="text-lg text-muted-foreground mt-2">{article.subtitle}</p>
        </CardHeader>
      </Card>

      {/* Key Takeaways */}
      <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-green-800">
            <CheckCircle className="h-5 w-5" />
            Key Takeaways
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {article.keyTakeaways.map((takeaway, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span className="text-green-800">{takeaway}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Article Content */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          {article.content.map((section, i) => (
            <RenderSection key={i} section={section} />
          ))}
        </CardContent>
      </Card>

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <Tag className="h-4 w-4 text-muted-foreground" />
        {article.tags.map(tag => (
          <Badge key={tag} variant="secondary">{tag}</Badge>
        ))}
      </div>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Continue Learning</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {relatedArticles.map(related => (
                <Link 
                  key={related.id} 
                  to={`/knowledge/${related.id}`}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="font-medium">{related.title}</p>
                    <p className="text-sm text-muted-foreground">{related.subtitle}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
