// ============================================
// Mental Health Knowledge Base - Extensible Design
// ============================================

export interface KnowledgeCategory {
  id: string
  name: string
  description: string
  icon: string
  color: string
}

export interface KnowledgeArticle {
  id: string
  categoryId: string
  title: string
  subtitle: string
  summary: string
  content: ArticleSection[]
  keyTakeaways: string[]
  relatedArticles: string[]
  readingTime: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  tags: string[]
}

export interface ArticleSection {
  type: 'heading' | 'paragraph' | 'list' | 'quote' | 'callout'
  content: string
  items?: string[]
  variant?: 'info' | 'success' | 'warning' | 'tip'
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  { id: 'neuroscience', name: 'Brain Science', description: 'Understanding how your brain works', icon: 'Brain', color: 'purple' },
  { id: 'neuroplasticity', name: 'Neuroplasticity', description: 'How your brain can rewire and heal', icon: 'Sparkles', color: 'green' },
  { id: 'psychology', name: 'Psychology', description: 'Cognitive and behavioral science', icon: 'Lightbulb', color: 'blue' },
  { id: 'treatment', name: 'Treatment Science', description: 'Evidence-based recovery approaches', icon: 'HeartPulse', color: 'pink' }
]

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'brain-basics',
    categoryId: 'neuroscience',
    title: 'Your Brain: The Control Center',
    subtitle: 'Understanding the basic structure and function of your brain',
    summary: 'Learn about key brain regions involved in emotions, thoughts, and behaviors.',
    readingTime: 8,
    difficulty: 'beginner',
    tags: ['brain anatomy', 'limbic system', 'prefrontal cortex'],
    relatedArticles: ['amygdala-fear', 'stress-response'],
    keyTakeaways: [
      'Your brain has specialized regions for different functions',
      'The limbic system processes emotions, the prefrontal cortex handles rational thinking',
      'These regions communicate constantly and can be improved',
      'Understanding your brain helps you work with it, not against it'
    ],
    content: [
      { type: 'paragraph', content: 'Your brain contains approximately 86 billion neurons. Understanding how it works is the first step toward taking control of your mental health.' },
      { type: 'heading', content: 'Key Brain Regions for Mental Health' },
      { type: 'list', content: 'Important Brain Structures:', items: [
        'Prefrontal Cortex (PFC): Your "rational brain" - decision-making, impulse control, emotion regulation',
        'Amygdala: Your "alarm system" - detects threats, triggers fear responses',
        'Hippocampus: Your "memory center" - processes memories, distinguishes past from present',
        'Anterior Cingulate Cortex: Your "conflict detector" - monitors errors, regulates emotions'
      ]},
      { type: 'callout', content: 'These brain regions are not fixed. Through therapy, meditation, and lifestyle changes, you can strengthen beneficial neural pathways.', variant: 'success' },
      { type: 'heading', content: 'The Emotional Brain vs. The Rational Brain' },
      { type: 'paragraph', content: 'Your brain has two main systems: a fast, automatic emotional system (limbic) and a slower, deliberate rational system (prefrontal cortex). Mental health challenges often involve an imbalance between these systems.' },
      { type: 'quote', content: 'When we understand that anxiety and depression are brain states that can be changed, we open the door to healing.' }
    ]
  },
  {
    id: 'amygdala-fear',
    categoryId: 'neuroscience',
    title: 'The Amygdala: Understanding Your Fear Response',
    subtitle: 'Why your brain sometimes overreacts to perceived threats',
    summary: 'Discover how the amygdala triggers anxiety and how to manage it.',
    readingTime: 7,
    difficulty: 'beginner',
    tags: ['amygdala', 'fear response', 'anxiety', 'fight-or-flight'],
    relatedArticles: ['brain-basics', 'stress-response'],
    keyTakeaways: [
      'The amygdala is designed to protect you by detecting threats',
      'In anxiety disorders, the amygdala can become oversensitive',
      'The amygdala can be "retrained" through exposure and cognitive techniques',
      'Physical symptoms of anxiety are normal brain responses, not dangerous'
    ],
    content: [
      { type: 'paragraph', content: 'The amygdala is a small, almond-shaped structure that acts as your personal alarm system. Its job is to detect potential threats - but sometimes it becomes too sensitive.' },
      { type: 'heading', content: 'The Fight-or-Flight Response' },
      { type: 'list', content: 'Physical Responses Include:', items: [
        'Increased heart rate - pumping blood to muscles',
        'Rapid breathing - getting more oxygen',
        'Sweating - cooling the body for action',
        'Muscle tension - preparing to fight or run'
      ]},
      { type: 'callout', content: 'These physical sensations are not dangerous - they are your body preparing to protect you.', variant: 'info' },
      { type: 'heading', content: 'When the Alarm System Becomes Oversensitive' },
      { type: 'paragraph', content: 'In anxiety disorders, the amygdala becomes hypervigilant, triggering alarm responses to non-dangerous situations. Like a smoke detector going off when you make toast.' },
      { type: 'callout', content: 'Research shows the amygdala can be "recalibrated" through exposure therapy, mindfulness, and cognitive restructuring.', variant: 'success' }
    ]
  },
  {
    id: 'neuroplasticity-basics',
    categoryId: 'neuroplasticity',
    title: 'Neuroplasticity: Your Brain Can Change',
    subtitle: 'The revolutionary science of brain rewiring',
    summary: 'Your brain can physically change throughout your entire life - and you can harness this for recovery.',
    readingTime: 10,
    difficulty: 'beginner',
    tags: ['neuroplasticity', 'brain change', 'recovery', 'hope'],
    relatedArticles: ['rewiring-anxiety', 'meditation-brain'],
    keyTakeaways: [
      'Your brain is not fixed - it changes throughout your entire life',
      'Repeated thoughts and behaviors physically reshape neural pathways',
      'You can intentionally strengthen helpful pathways and weaken harmful ones',
      'Recovery from mental health conditions is biologically possible'
    ],
    content: [
      { type: 'paragraph', content: 'For most of the 20th century, scientists believed the adult brain was fixed. We now know this is completely wrong. Your brain constantly rewires itself based on your experiences.' },
      { type: 'callout', content: 'Neuroplasticity means the brain you have today is not the brain you are stuck with. Every thought and action shapes your brain\'s structure.', variant: 'tip' },
      { type: 'heading', content: 'How Neuroplasticity Works' },
      { type: 'paragraph', content: '"Neurons that fire together, wire together." When you repeatedly think certain thoughts, the neural pathways become stronger and more efficient.' },
      { type: 'list', content: 'Key Principles:', items: [
        'Use it or lose it: Unused pathways become weaker',
        'Use it and improve it: Frequently activated pathways become stronger',
        'Repetition matters: Lasting change requires repeated practice',
        'Intensity matters: Focused attention accelerates learning'
      ]},
      { type: 'heading', content: 'What This Means for Mental Health' },
      { type: 'paragraph', content: 'If you have anxiety or depression, your brain has developed certain patterns. These patterns can be changed through therapy, meditation, exercise, and other interventions.' },
      { type: 'quote', content: 'The brain is like a muscle - the more you exercise certain neural pathways, the stronger they become.' },
      { type: 'callout', content: 'Research shows 8 weeks of mindfulness meditation produces measurable changes in brain structure.', variant: 'success' }
    ]
  },
  {
    id: 'rewiring-anxiety',
    categoryId: 'neuroplasticity',
    title: 'Rewiring the Anxious Brain',
    subtitle: 'Using neuroplasticity to reduce anxiety',
    summary: 'Learn strategies for weakening anxiety pathways and strengthening calm responses.',
    readingTime: 12,
    difficulty: 'intermediate',
    tags: ['anxiety', 'rewiring', 'exposure therapy', 'neural pathways'],
    relatedArticles: ['neuroplasticity-basics', 'amygdala-fear'],
    keyTakeaways: [
      'Anxiety creates strong neural pathways that can be weakened',
      'Avoidance strengthens anxiety; facing fears weakens it',
      'New, calmer responses can become your brain\'s default',
      'Consistency and patience are key to lasting change'
    ],
    content: [
      { type: 'paragraph', content: 'Anxiety is a pattern of brain activity that has become well-established through repetition. The same neuroplasticity that created these patterns can change them.' },
      { type: 'heading', content: 'How Anxiety Pathways Form' },
      { type: 'paragraph', content: 'Repeated anxiety creates a "superhighway" connecting situations to fear responses. This is why anxiety feels so automatic.' },
      { type: 'callout', content: 'Every time you avoid something because of anxiety, you strengthen the anxiety pathway. Every time you face your fear, you weaken it.', variant: 'warning' },
      { type: 'heading', content: 'Strategies for Rewiring' },
      { type: 'list', content: 'Evidence-Based Techniques:', items: [
        'Gradual Exposure: Facing feared situations in small steps',
        'Response Prevention: Resisting the urge to avoid or escape',
        'Cognitive Restructuring: Challenging anxious thoughts',
        'Mindfulness: Observing anxiety without reacting',
        'Relaxation Training: Building new calm response pathways'
      ]},
      { type: 'callout', content: 'Successful anxiety treatment produces visible changes in brain scans - reduced amygdala reactivity and increased prefrontal cortex activity.', variant: 'success' }
    ]
  },
  {
    id: 'recovery-possible',
    categoryId: 'treatment',
    title: 'Recovery Is Possible: The Science of Healing',
    subtitle: 'Evidence that mental health conditions can be overcome',
    summary: 'Scientific evidence shows mental health recovery is not just possible but expected with proper treatment.',
    readingTime: 11,
    difficulty: 'beginner',
    tags: ['recovery', 'hope', 'treatment outcomes', 'evidence'],
    relatedArticles: ['neuroplasticity-basics', 'cbt-science'],
    keyTakeaways: [
      'Mental health conditions are highly treatable',
      'Most people who receive treatment show significant improvement',
      'Recovery means living a fulfilling life, not being symptom-free',
      'The brain\'s plasticity makes lasting change possible'
    ],
    content: [
      { type: 'paragraph', content: 'If you are struggling with anxiety, depression, or other mental health challenges, here is the most important thing to know: recovery is the expected outcome with proper treatment.' },
      { type: 'callout', content: 'Research shows 60-80% of people with depression respond well to treatment. For anxiety disorders, success rates are 80-90% with evidence-based treatments.', variant: 'success' },
      { type: 'heading', content: 'What Does Recovery Mean?' },
      { type: 'paragraph', content: 'Recovery means developing skills and resilience to manage challenges and live a meaningful life. Many people in recovery describe being stronger than before.' },
      { type: 'heading', content: 'The Biological Basis of Recovery' },
      { type: 'list', content: 'Why Treatment Works:', items: [
        'Neuroplasticity allows the brain to form new, healthier patterns',
        'Therapy teaches skills that become automatic with practice',
        'Medication can help normalize brain chemistry',
        'Lifestyle factors support brain health',
        'Combined approaches often work better than single treatments'
      ]},
      { type: 'quote', content: 'Mental health conditions are medical conditions, not character flaws. Just as a broken bone can heal, a struggling brain can recover.' },
      { type: 'heading', content: 'Your Role in Recovery' },
      { type: 'paragraph', content: 'You are the most important factor in your recovery. By consistently practicing healthy coping strategies, you are actively rewiring your brain for wellness.' }
    ]
  },
  {
    id: 'cbt-science',
    categoryId: 'psychology',
    title: 'The Science Behind CBT',
    subtitle: 'Why Cognitive Behavioral Therapy works',
    summary: 'Understand the mechanisms that make CBT one of the most effective treatments.',
    readingTime: 10,
    difficulty: 'intermediate',
    tags: ['CBT', 'cognitive therapy', 'evidence-based', 'treatment'],
    relatedArticles: ['thought-patterns', 'neuroplasticity-basics'],
    keyTakeaways: [
      'CBT is one of the most researched psychological treatments',
      'It works by changing thought patterns that maintain problems',
      'CBT produces measurable changes in brain function',
      'Skills learned create lasting neural pathway changes'
    ],
    content: [
      { type: 'paragraph', content: 'Cognitive Behavioral Therapy is a structured, evidence-based treatment validated in hundreds of clinical trials.' },
      { type: 'heading', content: 'The CBT Model' },
      { type: 'paragraph', content: 'CBT is based on the idea that thoughts, feelings, and behaviors are interconnected. By changing thought patterns, we can change how we feel and act.' },
      { type: 'callout', content: 'CBT teaches skills that change your brain\'s habitual patterns, leading to lasting improvement.', variant: 'tip' },
      { type: 'heading', content: 'Neurological Evidence' },
      { type: 'list', content: 'Brain Changes After CBT:', items: [
        'Reduced amygdala activation to negative stimuli',
        'Increased prefrontal cortex activity during emotion regulation',
        'Normalized anterior cingulate cortex activity',
        'Changes similar to medication, but may be more lasting'
      ]},
      { type: 'paragraph', content: 'When you practice CBT techniques, you are literally rewiring your brain. Each time you challenge a negative thought, you weaken the old pathway and strengthen a new one.' }
    ]
  }
]

export function getArticlesByCategory(categoryId: string): KnowledgeArticle[] {
  return KNOWLEDGE_ARTICLES.filter(a => a.categoryId === categoryId)
}

export function getArticleById(articleId: string): KnowledgeArticle | undefined {
  return KNOWLEDGE_ARTICLES.find(a => a.id === articleId)
}

export function getRelatedArticles(articleId: string): KnowledgeArticle[] {
  const article = getArticleById(articleId)
  if (!article) return []
  return article.relatedArticles.map(id => getArticleById(id)).filter((a): a is KnowledgeArticle => !!a)
}
