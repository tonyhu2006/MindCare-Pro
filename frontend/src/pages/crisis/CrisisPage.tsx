import { AlertTriangle, Phone, MessageCircle, Heart, Shield, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function CrisisPage() {
  const emergencyContacts = [
    { name: 'National Suicide Prevention Lifeline', number: '988', description: '24/7 support' },
    { name: 'Crisis Text Line', number: 'Text HOME to 741741', description: 'Text-based support' },
    { name: 'Emergency Services', number: '911', description: 'Immediate emergency' },
  ]

  const copingStrategies = [
    { title: 'Deep Breathing', description: 'Try the 4-7-8 breathing technique', icon: '🌬️' },
    { title: 'Grounding', description: 'Use the 5-4-3-2-1 senses technique', icon: '🌳' },
    { title: 'Reach Out', description: 'Contact a trusted friend or family member', icon: '💬' },
    { title: 'Safe Space', description: 'Go to a calm, safe environment', icon: '🏠' },
  ]

  return (
    <div className="space-y-6">
      {/* Emergency Banner */}
      <Card className="bg-destructive/10 border-destructive">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-destructive">
                If you're in immediate danger, call 911
              </h2>
              <p className="text-muted-foreground mt-1">
                Your safety is the top priority. If you or someone else is in immediate danger, 
                please contact emergency services right away.
              </p>
              <div className="flex gap-3 mt-4">
                <Button variant="destructive" asChild>
                  <a href="tel:911">
                    <Phone className="mr-2 h-4 w-4" />
                    Call 911
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="tel:988">
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Call 988
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Emergency Contacts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-primary" />
              Crisis Hotlines
            </CardTitle>
            <CardDescription>24/7 support is available</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emergencyContacts.map((contact) => (
              <div key={contact.name} className="p-4 rounded-lg bg-muted/50">
                <h3 className="font-medium">{contact.name}</h3>
                <p className="text-lg font-bold text-primary mt-1">{contact.number}</p>
                <p className="text-sm text-muted-foreground">{contact.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Coping Strategies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Coping Strategies
            </CardTitle>
            <CardDescription>Things you can try right now</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {copingStrategies.map((strategy) => (
              <div
                key={strategy.title}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
              >
                <span className="text-2xl">{strategy.icon}</span>
                <div>
                  <p className="font-medium">{strategy.title}</p>
                  <p className="text-sm text-muted-foreground">{strategy.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Safety Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Your Safety Plan
          </CardTitle>
          <CardDescription>
            Create a personalized plan for managing crisis moments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground mb-4">
              You haven't created a safety plan yet. Having a plan can help you 
              navigate difficult moments.
            </p>
            <Button>Create Safety Plan</Button>
          </div>
        </CardContent>
      </Card>

      {/* Resources */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { name: 'SAMHSA National Helpline', url: 'https://www.samhsa.gov/find-help/national-helpline' },
              { name: 'International Association for Suicide Prevention', url: 'https://www.iasp.info/resources/Crisis_Centres/' },
              { name: 'Mental Health America', url: 'https://www.mhanational.org/' },
              { name: 'NAMI Helpline', url: 'https://www.nami.org/help' },
            ].map((resource) => (
              <a
                key={resource.name}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors"
              >
                <span className="font-medium">{resource.name}</span>
                <ExternalLink className="h-4 w-4 text-muted-foreground" />
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
