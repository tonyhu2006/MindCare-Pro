import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BookOpen, Plus, Calendar, Loader2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { useToast } from '@/components/ui/use-toast'
import { formatDate } from '@/lib/utils'

interface JournalEntry {
  id: string
  title: string
  content: string
  mood_before: string
  mood_after: string
  created_at: string
}

export default function JournalPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [isWriting, setIsWriting] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')

  const { data: entries, isLoading } = useQuery({
    queryKey: ['journalEntries'],
    queryFn: async () => {
      const response = await api.get('/journal/entries/')
      return response.data.data as JournalEntry[]
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; content: string }) => {
      const response = await api.post('/journal/entries/', data)
      return response.data
    },
    onSuccess: () => {
      toast({ title: 'Entry saved!', description: 'Your journal entry has been saved.' })
      queryClient.invalidateQueries({ queryKey: ['journalEntries'] })
      setIsWriting(false)
      setTitle('')
      setContent('')
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save entry.' })
    },
  })

  const handleSave = () => {
    if (!title.trim() || !content.trim()) return
    createMutation.mutate({ title, content })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Journal</h1>
          <p className="text-muted-foreground">Express your thoughts and feelings</p>
        </div>
        <Button onClick={() => setIsWriting(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Entry
        </Button>
      </div>

      {/* New Entry Form */}
      {isWriting && (
        <Card>
          <CardHeader>
            <CardTitle>New Journal Entry</CardTitle>
            <CardDescription>Write about your day, thoughts, or feelings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Give your entry a title..."
                className="w-full mt-1 p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="What's on your mind?"
                className="w-full mt-1 min-h-[200px] p-3 rounded-lg border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsWriting(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={createMutation.isPending || !title.trim() || !content.trim()}>
                {createMutation.isPending ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</>
                ) : 'Save Entry'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Journal Entries */}
      {entries && entries.length > 0 ? (
        <div className="space-y-4">
          {entries.map((entry) => (
            <Card key={entry.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{entry.title}</h3>
                    <p className="text-muted-foreground mt-2 line-clamp-3">{entry.content}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground ml-4">
                    <Calendar className="h-4 w-4" />
                    {formatDate(entry.created_at)}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No journal entries yet</p>
            <Button variant="link" onClick={() => setIsWriting(true)}>
              Write your first entry
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
