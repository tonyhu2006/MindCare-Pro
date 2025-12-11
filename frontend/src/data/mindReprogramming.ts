// ============================================
// Mind Reprogramming Therapy Module
// Based on Mel Robbins' theories and RAS neuroscience
// ============================================

export interface RASEducationContent {
  id: string
  title: string
  description: string
  icon: string
  keyPoints: string[]
  example?: {
    title: string
    description: string
  }
}

export interface InnerCriticPattern {
  id: string
  name: string
  description: string
  examples: string[]
  reframingStrategies: string[]
  icon: string
}

export interface FiveSecondRuleStep {
  id: string
  step: number
  title: string
  description: string
  tip: string
}

export interface VisualizationExercise {
  id: string
  name: string
  duration: string
  description: string
  steps: string[]
  benefits: string[]
  icon: string
  audioGuide?: boolean
}

export interface HighFiveAffirmation {
  id: string
  category: 'self-worth' | 'capability' | 'resilience' | 'growth' | 'peace'
  affirmation: string
  explanation: string
}

export interface EvidenceCollectionPrompt {
  id: string
  category: string
  prompt: string
  examples: string[]
}

export interface DailyChallenge {
  id: string
  day: number
  title: string
  description: string
  task: string
  reflection: string
}

// ============================================
// RAS AWARENESS EDUCATION CONTENT
// ============================================
export const RAS_EDUCATION: RASEducationContent[] = [
  {
    id: 'what-is-ras',
    title: 'What is the Reticular Activating System?',
    description: 'The RAS is a network of neurons in your brainstem that acts as your brain\'s gatekeeper, filtering the millions of bits of information you receive every second.',
    icon: 'Brain',
    keyPoints: [
      'Your brain receives approximately 11 million bits of information per second',
      'Your conscious mind can only process about 50 bits per second',
      'The RAS decides what gets through to your conscious awareness',
      'It prioritizes information based on your beliefs, goals, and focus'
    ],
    example: {
      title: 'The Cocktail Party Effect',
      description: 'In a noisy room, you can suddenly hear your name mentioned across the room. Your RAS filtered out all other conversations but flagged your name as important.'
    }
  },
  {
    id: 'new-car-effect',
    title: 'The "New Car Effect" (Baader-Meinhof Phenomenon)',
    description: 'When you decide to buy a red car, suddenly you see red cars everywhere. They were always there - your RAS just started highlighting them.',
    icon: 'Car',
    keyPoints: [
      'The cars didn\'t multiply - your attention filter changed',
      'Whatever you focus on, your brain will find more evidence of',
      'This works for both positive AND negative beliefs',
      'You can intentionally reprogram what your RAS looks for'
    ],
    example: {
      title: 'Pregnancy Awareness',
      description: 'When someone is pregnant or trying to conceive, they suddenly notice pregnant women and babies everywhere. The RAS has been programmed to spot them.'
    }
  },
  {
    id: 'ras-and-beliefs',
    title: 'How RAS Shapes Your Reality',
    description: 'Your RAS doesn\'t distinguish between helpful and harmful beliefs - it simply finds evidence for whatever you believe to be true.',
    icon: 'Filter',
    keyPoints: [
      'If you believe "I\'m unlucky," your RAS will highlight every misfortune',
      'If you believe "People are kind," you\'ll notice acts of kindness',
      'Negative beliefs create a self-fulfilling prophecy',
      'The good news: you can consciously reprogram your RAS'
    ],
    example: {
      title: 'The Job Interview',
      description: 'Someone who believes "I always mess up interviews" will notice every small mistake they make, while missing all the things they did well.'
    }
  },
  {
    id: 'brain-bug',
    title: 'The Brain\'s "Bug": Negativity Bias',
    description: 'Your brain evolved to prioritize threats over opportunities. This "negativity bias" means your RAS naturally filters for problems unless you consciously redirect it.',
    icon: 'AlertTriangle',
    keyPoints: [
      'Negative experiences are processed more thoroughly than positive ones',
      'It takes 5 positive experiences to balance 1 negative one',
      'This was useful for survival but creates anxiety in modern life',
      'Awareness is the first step to overriding this default setting'
    ],
    example: {
      title: 'Performance Review',
      description: 'You receive 10 compliments and 1 criticism. Your brain fixates on the criticism, replaying it for days while forgetting the praise.'
    }
  },
  {
    id: 'reprogramming-ras',
    title: 'Reprogramming Your RAS',
    description: 'You can intentionally change what your RAS filters for by consistently directing your attention to what you want to see more of.',
    icon: 'RefreshCw',
    keyPoints: [
      'Set clear intentions about what you want to notice',
      'Write down your goals - this signals importance to your RAS',
      'Actively look for evidence that supports positive beliefs',
      'Practice gratitude to train your RAS to spot good things',
      'Visualization primes your RAS to recognize opportunities'
    ],
    example: {
      title: 'The Opportunity Seeker',
      description: 'By setting an intention to "notice opportunities for connection," you\'ll start seeing chances to meet people, network, and build relationships that were always there.'
    }
  }
]

// ============================================
// INNER CRITIC PATTERNS
// ============================================
export const INNER_CRITIC_PATTERNS: InnerCriticPattern[] = [
  {
    id: 'perfectionist',
    name: 'The Perfectionist',
    description: 'This voice tells you nothing is ever good enough. It focuses on flaws and mistakes, ignoring achievements.',
    examples: [
      '"You should have done better"',
      '"That tiny mistake ruined everything"',
      '"If it\'s not perfect, don\'t bother"',
      '"Everyone will notice that error"'
    ],
    reframingStrategies: [
      'Progress over perfection - what did you learn?',
      'Would you say this to a friend who made the same mistake?',
      'Name 3 things you did well before focusing on improvements',
      'Perfection is the enemy of done'
    ],
    icon: 'Target'
  },
  {
    id: 'imposter',
    name: 'The Imposter',
    description: 'This voice makes you feel like a fraud, convincing you that your success is luck and you\'ll be "found out."',
    examples: [
      '"You don\'t belong here"',
      '"They\'ll realize you\'re not qualified"',
      '"You just got lucky"',
      '"Real experts don\'t struggle like you do"'
    ],
    reframingStrategies: [
      'List your qualifications and achievements objectively',
      'Remember: even experts started as beginners',
      'Feeling like an imposter often means you\'re growing',
      'Ask yourself: what evidence supports that I DO belong?'
    ],
    icon: 'Mask'
  },
  {
    id: 'catastrophizer',
    name: 'The Catastrophizer',
    description: 'This voice jumps to worst-case scenarios, turning small problems into disasters.',
    examples: [
      '"This is going to be a complete disaster"',
      '"Everything is falling apart"',
      '"I\'ll never recover from this"',
      '"What if the worst happens?"'
    ],
    reframingStrategies: [
      'What\'s the most LIKELY outcome, not the worst?',
      'Have you survived similar situations before?',
      'On a scale of 1-10, how bad is this really?',
      'What would you tell a friend in this situation?'
    ],
    icon: 'CloudLightning'
  },
  {
    id: 'comparer',
    name: 'The Comparer',
    description: 'This voice constantly measures you against others, always finding you lacking.',
    examples: [
      '"They\'re so much better than you"',
      '"You\'ll never be as successful as them"',
      '"Everyone else has it figured out"',
      '"You\'re falling behind"'
    ],
    reframingStrategies: [
      'You\'re comparing your behind-the-scenes to their highlight reel',
      'Focus on your own progress, not others\' positions',
      'What unique strengths do YOU bring?',
      'Their success doesn\'t diminish your worth'
    ],
    icon: 'Users'
  },
  {
    id: 'self-doubter',
    name: 'The Self-Doubter',
    description: 'This voice questions your abilities and decisions, creating paralysis through uncertainty.',
    examples: [
      '"Are you sure you can do this?"',
      '"What if you\'re wrong?"',
      '"You\'re not smart/talented/capable enough"',
      '"Maybe you should just give up"'
    ],
    reframingStrategies: [
      'Doubt is normal - it doesn\'t mean you\'re incapable',
      'What evidence do you have that you CAN do this?',
      'Action creates clarity - start before you\'re ready',
      'You\'ve doubted yourself before and succeeded anyway'
    ],
    icon: 'HelpCircle'
  },
  {
    id: 'guilt-tripper',
    name: 'The Guilt-Tripper',
    description: 'This voice makes you feel guilty for prioritizing yourself or not meeting impossible standards.',
    examples: [
      '"You should be doing more"',
      '"How can you rest when there\'s so much to do?"',
      '"You\'re being selfish"',
      '"A good person would..."'
    ],
    reframingStrategies: [
      'Self-care is not selfish - it\'s necessary',
      'You can\'t pour from an empty cup',
      'Setting boundaries is healthy, not mean',
      'Your worth isn\'t determined by your productivity'
    ],
    icon: 'Heart'
  }
]

// ============================================
// 5 SECOND RULE IMPLEMENTATION
// ============================================
export const FIVE_SECOND_RULE_STEPS: FiveSecondRuleStep[] = [
  {
    id: 'recognize',
    step: 1,
    title: 'Recognize the Impulse',
    description: 'Notice when you have an instinct to act on a goal or make a positive change. This is your "push moment."',
    tip: 'The impulse might be to speak up in a meeting, get out of bed, start a task, or make a healthy choice.'
  },
  {
    id: 'countdown',
    step: 2,
    title: 'Start the Countdown',
    description: 'Immediately count backwards: 5-4-3-2-1. This interrupts your brain\'s habit loops and activates your prefrontal cortex.',
    tip: 'Counting backwards requires concentration, which prevents your brain from talking you out of action.'
  },
  {
    id: 'move',
    step: 3,
    title: 'Move Physically',
    description: 'When you hit "1," take immediate physical action. Stand up, raise your hand, pick up the phone, or take the first step.',
    tip: 'Physical movement is crucial - it creates a "starting ritual" that your brain will learn to associate with action.'
  },
  {
    id: 'commit',
    step: 4,
    title: 'Commit to the Action',
    description: 'Don\'t stop to think or evaluate. Your brain will try to find reasons not to act. Push through the initial resistance.',
    tip: 'You don\'t have to feel like doing it. Motivation comes AFTER you start, not before.'
  },
  {
    id: 'celebrate',
    step: 5,
    title: 'Celebrate Small Wins',
    description: 'Acknowledge every time you use the rule successfully. This reinforces the neural pathway and makes it easier next time.',
    tip: 'Even a small mental "yes!" or fist pump helps wire the habit into your brain.'
  }
]

export const FIVE_SECOND_RULE_SCIENCE = {
  title: 'The Neuroscience Behind the 5 Second Rule',
  description: 'Understanding why counting backwards works to overcome hesitation and build new habits.',
  mechanisms: [
    {
      name: 'Prefrontal Cortex Activation',
      description: 'Counting backwards requires focus and concentration, which activates your prefrontal cortex - the part of your brain responsible for decision-making and behavior change.',
      icon: 'Brain'
    },
    {
      name: 'Habit Loop Interruption',
      description: 'Your brain has established patterns of hesitation and procrastination. The countdown interrupts these automatic responses before they can take over.',
      icon: 'Pause'
    },
    {
      name: 'Starting Ritual Creation',
      description: 'The countdown becomes a "starting ritual" - a consistent cue that tells your brain it\'s time to act. Over time, this becomes automatic.',
      icon: 'Play'
    },
    {
      name: 'Amygdala Override',
      description: 'By acting within 5 seconds, you move before your amygdala (fear center) can generate anxiety and excuses that stop you.',
      icon: 'Shield'
    }
  ],
  useCases: [
    'Getting out of bed when the alarm goes off',
    'Speaking up in meetings or social situations',
    'Starting difficult tasks you\'ve been avoiding',
    'Making healthy choices (exercise, diet)',
    'Having difficult conversations',
    'Breaking procrastination cycles',
    'Overcoming social anxiety',
    'Building new positive habits'
  ]
}

// ============================================
// HIGH 5 HABIT AFFIRMATIONS
// ============================================
export const HIGH_FIVE_AFFIRMATIONS: HighFiveAffirmation[] = [
  // Self-Worth
  {
    id: 'worth-1',
    category: 'self-worth',
    affirmation: 'I am worthy of love and respect, including from myself.',
    explanation: 'Your worth is inherent, not earned through achievements or others\' approval.'
  },
  {
    id: 'worth-2',
    category: 'self-worth',
    affirmation: 'I am enough, exactly as I am right now.',
    explanation: 'You don\'t need to change to deserve good things. Growth is a choice, not a requirement for worthiness.'
  },
  {
    id: 'worth-3',
    category: 'self-worth',
    affirmation: 'My past does not define my future.',
    explanation: 'Every moment is a chance to begin again. Your history is not your destiny.'
  },
  // Capability
  {
    id: 'capable-1',
    category: 'capability',
    affirmation: 'I have overcome challenges before, and I will overcome this too.',
    explanation: 'You have a 100% survival rate for difficult days. That\'s evidence of your strength.'
  },
  {
    id: 'capable-2',
    category: 'capability',
    affirmation: 'I am capable of learning and growing.',
    explanation: 'Your brain has neuroplasticity - it can form new connections at any age.'
  },
  {
    id: 'capable-3',
    category: 'capability',
    affirmation: 'I trust myself to handle whatever comes my way.',
    explanation: 'You may not know HOW you\'ll handle it yet, but you will figure it out.'
  },
  // Resilience
  {
    id: 'resilience-1',
    category: 'resilience',
    affirmation: 'Setbacks are setups for comebacks.',
    explanation: 'Every failure contains lessons that make future success more likely.'
  },
  {
    id: 'resilience-2',
    category: 'resilience',
    affirmation: 'I am stronger than my fears.',
    explanation: 'Fear is just a feeling, not a fact. You can feel afraid and still take action.'
  },
  {
    id: 'resilience-3',
    category: 'resilience',
    affirmation: 'Difficult times are temporary. My strength is permanent.',
    explanation: 'Situations change. The resilience you build lasts forever.'
  },
  // Growth
  {
    id: 'growth-1',
    category: 'growth',
    affirmation: 'Every day I am becoming a better version of myself.',
    explanation: 'Small improvements compound over time into remarkable transformation.'
  },
  {
    id: 'growth-2',
    category: 'growth',
    affirmation: 'I embrace challenges as opportunities to grow.',
    explanation: 'Comfort zones feel safe but growth happens at the edges.'
  },
  {
    id: 'growth-3',
    category: 'growth',
    affirmation: 'My potential is unlimited.',
    explanation: 'The only limits that truly exist are the ones you accept.'
  },
  // Peace
  {
    id: 'peace-1',
    category: 'peace',
    affirmation: 'I release what I cannot control.',
    explanation: 'Peace comes from focusing your energy on what you CAN influence.'
  },
  {
    id: 'peace-2',
    category: 'peace',
    affirmation: 'I choose peace over perfection.',
    explanation: 'Done is better than perfect. Progress brings more joy than endless striving.'
  },
  {
    id: 'peace-3',
    category: 'peace',
    affirmation: 'I am at peace with who I am becoming.',
    explanation: 'The journey matters as much as the destination. Enjoy the process.'
  }
]

export const HIGH_FIVE_HABIT_GUIDE = {
  title: 'The High 5 Habit',
  subtitle: 'Transform your relationship with yourself in 5 seconds a day',
  description: 'Every morning, look at yourself in the mirror and give yourself a high five. This simple act leverages your brain\'s positive associations with high fives to build self-encouragement.',
  science: [
    'High fives are universally associated with celebration, encouragement, and support',
    'Your brain doesn\'t distinguish between receiving a high five from others vs. yourself',
    'The physical gesture activates the same neural pathways as receiving encouragement',
    'Consistent practice rewires your default self-talk from criticism to support'
  ],
  steps: [
    'Stand in front of a mirror each morning',
    'Look yourself in the eyes',
    'Raise your hand and high five your reflection',
    'Say an affirmation or simply acknowledge yourself',
    'Notice how it feels - awkward at first is normal!'
  ],
  tips: [
    'Do it immediately after brushing your teeth to build a habit stack',
    'It will feel weird at first - that\'s your brain resisting change',
    'Combine with a morning affirmation for extra impact',
    'Track your streak to build momentum'
  ]
}

// ============================================
// EVIDENCE COLLECTION PROMPTS
// ============================================
export const EVIDENCE_COLLECTION_PROMPTS: EvidenceCollectionPrompt[] = [
  {
    id: 'capability',
    category: 'I am capable',
    prompt: 'What did I accomplish today, no matter how small?',
    examples: [
      'I finished a task I\'d been putting off',
      'I handled a difficult conversation',
      'I learned something new',
      'I showed up even when I didn\'t feel like it'
    ]
  },
  {
    id: 'worthy',
    category: 'I am worthy of good things',
    prompt: 'What good thing happened to me today?',
    examples: [
      'Someone smiled at me',
      'I received a compliment',
      'Something went smoothly',
      'I enjoyed a moment of peace'
    ]
  },
  {
    id: 'supported',
    category: 'I am supported',
    prompt: 'How did someone show they care about me today?',
    examples: [
      'A friend checked in on me',
      'Someone held the door',
      'I received helpful advice',
      'Someone listened to me'
    ]
  },
  {
    id: 'resilient',
    category: 'I am resilient',
    prompt: 'What challenge did I face and how did I handle it?',
    examples: [
      'I stayed calm in a stressful situation',
      'I didn\'t give up when things got hard',
      'I asked for help when I needed it',
      'I tried again after failing'
    ]
  },
  {
    id: 'growing',
    category: 'I am growing',
    prompt: 'What did I learn or how did I improve today?',
    examples: [
      'I noticed a pattern in my thinking',
      'I tried a new approach',
      'I stepped outside my comfort zone',
      'I practiced a new skill'
    ]
  },
  {
    id: 'opportunities',
    category: 'Opportunities are everywhere',
    prompt: 'What opportunity did I notice or create today?',
    examples: [
      'I met someone new',
      'I discovered a resource',
      'I saw a chance to help someone',
      'I found a solution to a problem'
    ]
  }
]

// ============================================
// VISUALIZATION EXERCISES
// ============================================
export const VISUALIZATION_EXERCISES: VisualizationExercise[] = [
  {
    id: 'future-self',
    name: 'Meet Your Future Self',
    duration: '10 minutes',
    description: 'Visualize the best version of yourself one year from now. See how they live, feel, and act.',
    steps: [
      'Find a quiet, comfortable place and close your eyes',
      'Take 5 deep breaths to relax your body',
      'Imagine yourself one year from today',
      'See yourself having achieved your most important goal',
      'Notice how you look, how you carry yourself',
      'Feel the confidence and peace in your body',
      'Ask your future self: "What advice do you have for me?"',
      'Listen for the answer',
      'Thank your future self and slowly return to the present',
      'Write down any insights that came to you'
    ],
    benefits: [
      'Clarifies your goals and values',
      'Activates your RAS to spot opportunities',
      'Builds motivation through emotional connection',
      'Creates a mental blueprint for success'
    ],
    icon: 'User',
    audioGuide: true
  },
  {
    id: 'safe-place',
    name: 'Your Safe Place',
    duration: '8 minutes',
    description: 'Create a mental sanctuary you can visit anytime you need calm and safety.',
    steps: [
      'Close your eyes and take slow, deep breaths',
      'Imagine a place where you feel completely safe and at peace',
      'It can be real or imaginary - a beach, forest, room, or anywhere',
      'Notice the details: colors, textures, sounds, smells',
      'Feel the temperature and any sensations on your skin',
      'Know that this place is always available to you',
      'Spend a few minutes simply being in this space',
      'When ready, slowly bring your awareness back to the present',
      'Remember: you can return here anytime'
    ],
    benefits: [
      'Reduces anxiety and stress quickly',
      'Provides a mental escape during difficult moments',
      'Activates the parasympathetic nervous system',
      'Builds a reliable coping tool'
    ],
    icon: 'Home',
    audioGuide: true
  },
  {
    id: 'success-rehearsal',
    name: 'Success Rehearsal',
    duration: '5 minutes',
    description: 'Mentally rehearse an upcoming challenging situation going perfectly.',
    steps: [
      'Think of an upcoming situation you\'re anxious about',
      'Close your eyes and take calming breaths',
      'Imagine yourself arriving at the situation feeling confident',
      'See yourself handling every part with ease and skill',
      'Notice how calm and capable you feel',
      'Visualize the best possible outcome',
      'Feel the satisfaction of success',
      'Open your eyes, carrying that confidence with you'
    ],
    benefits: [
      'Reduces anticipatory anxiety',
      'Primes your brain for success',
      'Builds confidence through mental practice',
      'Athletes and performers use this technique regularly'
    ],
    icon: 'Award',
    audioGuide: true
  },
  {
    id: 'gratitude-visualization',
    name: 'Gratitude Immersion',
    duration: '7 minutes',
    description: 'Deeply visualize and feel gratitude for the good things in your life.',
    steps: [
      'Sit comfortably and close your eyes',
      'Think of something you\'re grateful for',
      'Don\'t just think it - visualize it in detail',
      'See the person, place, or thing clearly',
      'Feel the warmth of gratitude in your chest',
      'Let that feeling expand through your whole body',
      'Move to another thing you\'re grateful for',
      'Repeat with 3-5 items',
      'Open your eyes, carrying gratitude with you'
    ],
    benefits: [
      'Shifts focus from lack to abundance',
      'Reprograms RAS to notice more good things',
      'Releases dopamine and serotonin',
      'Builds a positive emotional baseline'
    ],
    icon: 'Heart',
    audioGuide: true
  }
]

// ============================================
// 21-DAY CHALLENGE PROGRAM
// ============================================
export const TWENTY_ONE_DAY_CHALLENGE: DailyChallenge[] = [
  // Week 1: Awareness
  {
    id: 'day-1',
    day: 1,
    title: 'Meet Your Inner Critic',
    description: 'Today, simply notice your negative self-talk without trying to change it.',
    task: 'Carry a small notebook or use your phone. Every time you notice a negative thought about yourself, write it down. Don\'t judge - just observe.',
    reflection: 'How many negative thoughts did you catch? Were there patterns? What situations triggered them?'
  },
  {
    id: 'day-2',
    day: 2,
    title: 'The RAS Experiment',
    description: 'Experience your RAS in action with a simple experiment.',
    task: 'Choose a specific color (like yellow). Set an intention to notice that color everywhere today. Count how many times you see it.',
    reflection: 'How many times did you notice your chosen color? Were you surprised by how often it appeared? This is your RAS at work!'
  },
  {
    id: 'day-3',
    day: 3,
    title: 'First High Five',
    description: 'Begin the High 5 Habit.',
    task: 'This morning, look in the mirror and give yourself a high five. It will feel awkward - do it anyway!',
    reflection: 'How did it feel? Awkward? Silly? Did you notice any resistance? That resistance is your old programming.'
  },
  {
    id: 'day-4',
    day: 4,
    title: '5 Second Rule Introduction',
    description: 'Use the 5 Second Rule for the first time.',
    task: 'When your alarm goes off, count 5-4-3-2-1 and immediately get out of bed. No snoozing!',
    reflection: 'Did you do it? How did it feel to override the urge to stay in bed? This is the power of the countdown.'
  },
  {
    id: 'day-5',
    day: 5,
    title: 'Evidence Collection Begins',
    description: 'Start training your RAS to find positive evidence.',
    task: 'Tonight, write down 3 things that went well today. They can be small - a good cup of coffee counts!',
    reflection: 'Was it hard to find 3 things? As you practice, your RAS will get better at spotting them.'
  },
  {
    id: 'day-6',
    day: 6,
    title: 'Reframe One Thought',
    description: 'Practice cognitive reframing.',
    task: 'Catch one negative thought today and actively reframe it. Example: "I\'m so stupid" → "I\'m learning and that\'s okay."',
    reflection: 'What thought did you reframe? How did the reframe feel? Did it change your emotional state?'
  },
  {
    id: 'day-7',
    day: 7,
    title: 'Week 1 Review',
    description: 'Reflect on your first week of mind reprogramming.',
    task: 'Review your notes from the week. What patterns do you see? What\'s been easiest? Hardest?',
    reflection: 'Celebrate completing Week 1! What\'s one insight you\'ve gained about how your mind works?'
  },
  // Week 2: Practice
  {
    id: 'day-8',
    day: 8,
    title: 'Visualization Introduction',
    description: 'Try your first visualization exercise.',
    task: 'Do the "Meet Your Future Self" visualization. Spend 10 minutes seeing your best self one year from now.',
    reflection: 'What did your future self look like? What advice did they give you? Write it down.'
  },
  {
    id: 'day-9',
    day: 9,
    title: '5 Second Rule Expansion',
    description: 'Use the rule for something beyond getting out of bed.',
    task: 'Identify one thing you\'ve been procrastinating. When you think of it, count 5-4-3-2-1 and take the first small step.',
    reflection: 'What task did you tackle? How did it feel to break through the resistance?'
  },
  {
    id: 'day-10',
    day: 10,
    title: 'Affirmation Practice',
    description: 'Add affirmations to your High 5.',
    task: 'During your morning High 5, say one affirmation out loud: "I am capable of handling whatever today brings."',
    reflection: 'Did saying it out loud feel different than thinking it? What emotions came up?'
  },
  {
    id: 'day-11',
    day: 11,
    title: 'Opportunity Hunting',
    description: 'Reprogram your RAS to spot opportunities.',
    task: 'Set an intention: "Today I will notice opportunities." At the end of the day, list every opportunity you noticed.',
    reflection: 'What opportunities did you find? Were any surprising? Your RAS is learning!'
  },
  {
    id: 'day-12',
    day: 12,
    title: 'Inner Critic Dialogue',
    description: 'Have a conversation with your inner critic.',
    task: 'When you hear negative self-talk, respond to it like you would to a worried friend: "I hear you\'re concerned, but I\'ve got this."',
    reflection: 'How did it feel to respond to your inner critic instead of believing it?'
  },
  {
    id: 'day-13',
    day: 13,
    title: 'Gratitude Visualization',
    description: 'Deepen your gratitude practice.',
    task: 'Do the Gratitude Immersion visualization. Really feel the gratitude, don\'t just think it.',
    reflection: 'What did you visualize? How did your body feel during the exercise?'
  },
  {
    id: 'day-14',
    day: 14,
    title: 'Week 2 Review',
    description: 'Reflect on your second week.',
    task: 'Compare how you feel now to Day 1. What\'s different? What habits are forming?',
    reflection: 'You\'re halfway through! What practice has been most impactful so far?'
  },
  // Week 3: Integration
  {
    id: 'day-15',
    day: 15,
    title: 'Morning Routine Stack',
    description: 'Combine your practices into a morning routine.',
    task: 'Create a 10-minute morning routine: High 5 + Affirmation + Brief Visualization + Set Daily Intention.',
    reflection: 'How did starting your day this way affect the rest of your day?'
  },
  {
    id: 'day-16',
    day: 16,
    title: 'Social 5 Second Rule',
    description: 'Use the rule in a social situation.',
    task: 'When you have an impulse to connect with someone (say hi, give a compliment, ask a question), count 5-4-3-2-1 and do it.',
    reflection: 'What social action did you take? How did the other person respond?'
  },
  {
    id: 'day-17',
    day: 17,
    title: 'Evidence Journal',
    description: 'Expand your evidence collection.',
    task: 'Collect evidence for a new belief: "Good things happen to me." Find at least 5 examples today.',
    reflection: 'What evidence did you find? Is your RAS getting better at spotting positive things?'
  },
  {
    id: 'day-18',
    day: 18,
    title: 'Success Rehearsal',
    description: 'Prepare for an upcoming challenge.',
    task: 'Think of something coming up that makes you nervous. Do the Success Rehearsal visualization.',
    reflection: 'What did you visualize? Do you feel more prepared and confident?'
  },
  {
    id: 'day-19',
    day: 19,
    title: 'Teach Someone',
    description: 'Solidify your learning by teaching.',
    task: 'Explain the RAS or 5 Second Rule to someone else. Teaching deepens understanding.',
    reflection: 'Who did you teach? What questions did they ask? Did explaining it give you new insights?'
  },
  {
    id: 'day-20',
    day: 20,
    title: 'Full Day Practice',
    description: 'Use all your tools throughout the day.',
    task: 'Morning routine + 5 Second Rule whenever needed + Evidence collection + Evening reflection.',
    reflection: 'How did it feel to have a full toolkit? Which tools did you use most?'
  },
  {
    id: 'day-21',
    day: 21,
    title: 'Celebration & Commitment',
    description: 'Celebrate your transformation and plan for the future.',
    task: 'Review your entire journey. Write a letter to yourself about what you\'ve learned and commit to continuing.',
    reflection: 'How have you changed in 21 days? What practices will you continue? You\'ve rewired your brain!'
  }
]

// ============================================
// MODULE CONFIGURATION
// ============================================
export const MIND_REPROGRAMMING_CONFIG = {
  moduleName: 'Mind Reprogramming Therapy',
  moduleDescription: 'Rewire your brain using neuroscience-based techniques from Mel Robbins and RAS research.',
  icon: 'Brain',
  color: 'purple',
  sections: [
    {
      id: 'ras-awareness',
      name: 'RAS Awareness',
      description: 'Understand how your brain filters reality',
      icon: 'Eye'
    },
    {
      id: 'inner-critic',
      name: 'Inner Critic',
      description: 'Identify and reframe negative self-talk',
      icon: 'MessageCircle'
    },
    {
      id: 'five-second-rule',
      name: '5 Second Rule',
      description: 'Break through hesitation and take action',
      icon: 'Timer'
    },
    {
      id: 'ras-reprogramming',
      name: 'RAS Reprogramming',
      description: 'Train your brain to find what you want',
      icon: 'RefreshCw'
    },
    {
      id: 'high-five-habit',
      name: 'High 5 Habit',
      description: 'Build self-encouragement through daily ritual',
      icon: 'Hand'
    },
    {
      id: 'visualization',
      name: 'Visualization',
      description: 'Use mental imagery to prime success',
      icon: 'Image'
    }
  ],
  challengeDuration: 21,
  scienceReferences: [
    'Robbins, M. (2017). The 5 Second Rule. Savio Republic.',
    'Robbins, M. (2021). The High 5 Habit. Hay House.',
    'Robbins, M. (2024). The Let Them Theory. Hay House.',
    'Moruzzi, G., & Magoun, H. W. (1949). Brain stem reticular formation and activation of the EEG.',
    'Baumeister, R. F., et al. (2001). Bad is stronger than good. Review of General Psychology.'
  ]
}
