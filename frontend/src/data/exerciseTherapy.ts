// ============================================
// Exercise & Sport Therapy Module
// Science-based physical activity interventions for mental health
// ============================================

export interface ExerciseFact {
  id: string
  title: string
  content: string
  source?: string
  icon: string
}

export interface ExerciseType {
  id: string
  name: string
  description: string
  icon: string
  color: string
  mentalHealthBenefits: string[]
  bestFor: ('anxiety' | 'depression' | 'stress' | 'sleep' | 'focus')[]
  intensity: 'low' | 'moderate' | 'high' | 'variable'
  duration: string
  frequency: string
  examples: string[]
  tips: string[]
  contraindications?: string[]
}

export interface ExercisePrescription {
  id: string
  name: string
  targetCondition: 'anxiety' | 'depression' | 'both'
  weeklyPlan: WeeklyExercisePlan
  progressionTips: string[]
  warnings: string[]
}

export interface WeeklyExercisePlan {
  monday: DailyExercise
  tuesday: DailyExercise
  wednesday: DailyExercise
  thursday: DailyExercise
  friday: DailyExercise
  saturday: DailyExercise
  sunday: DailyExercise
}

export interface DailyExercise {
  type: string
  activity: string
  duration: string
  intensity: string
  notes?: string
}

export interface NeuroscienceMechanism {
  id: string
  name: string
  description: string
  icon: string
  details: string[]
}

// ============================================
// NEUROSCIENCE OF EXERCISE & MENTAL HEALTH
// ============================================
export const EXERCISE_NEUROSCIENCE: NeuroscienceMechanism[] = [
  {
    id: 'endorphins',
    name: 'Endorphin Release',
    description: 'Exercise triggers the release of endorphins - your body\'s natural painkillers and mood elevators.',
    icon: 'Sparkles',
    details: [
      'Endorphins bind to opioid receptors, creating feelings of euphoria',
      'The "runner\'s high" typically occurs after 20-30 minutes of sustained exercise',
      'Effects can last 2-4 hours after exercise',
      'Regular exercise increases baseline endorphin levels'
    ]
  },
  {
    id: 'bdnf',
    name: 'BDNF Production',
    description: 'Exercise increases Brain-Derived Neurotrophic Factor (BDNF) - "fertilizer for the brain".',
    icon: 'Brain',
    details: [
      'BDNF promotes growth of new neurons (neurogenesis)',
      'Strengthens existing neural connections',
      'Low BDNF is linked to depression; exercise can increase it by 200-300%',
      'Effects are most pronounced with aerobic exercise'
    ]
  },
  {
    id: 'neurotransmitters',
    name: 'Neurotransmitter Balance',
    description: 'Exercise naturally regulates serotonin, dopamine, and norepinephrine - the same targets as antidepressants.',
    icon: 'Zap',
    details: [
      'Increases serotonin synthesis and release (mood regulation)',
      'Boosts dopamine (motivation and reward)',
      'Elevates norepinephrine (alertness and energy)',
      'Effects can be comparable to medication for mild-moderate depression'
    ]
  },
  {
    id: 'hpa-axis',
    name: 'Stress Response Regulation',
    description: 'Regular exercise recalibrates the HPA axis, reducing cortisol and improving stress resilience.',
    icon: 'Shield',
    details: [
      'Lowers baseline cortisol levels over time',
      'Improves cortisol awakening response',
      'Reduces inflammatory markers linked to depression',
      'Builds stress resilience through controlled stress exposure'
    ]
  },
  {
    id: 'hippocampus',
    name: 'Hippocampus Growth',
    description: 'Exercise increases hippocampal volume - the brain region that shrinks in depression.',
    icon: 'TrendingUp',
    details: [
      'Aerobic exercise can increase hippocampus size by 2% in 1 year',
      'Reverses age-related and depression-related shrinkage',
      'Improves memory and emotional regulation',
      'Effects visible on brain scans after 3-6 months'
    ]
  },
  {
    id: 'sleep',
    name: 'Sleep Architecture',
    description: 'Exercise improves sleep quality, which is crucial for mental health recovery.',
    icon: 'Moon',
    details: [
      'Increases slow-wave (deep) sleep by 20-30%',
      'Reduces time to fall asleep',
      'Improves sleep efficiency',
      'Morning/afternoon exercise is best; avoid intense exercise 3 hours before bed'
    ]
  }
]

// ============================================
// EXERCISE SCIENCE FACTS
// ============================================
export const EXERCISE_FACTS: ExerciseFact[] = [
  {
    id: 'fact-1',
    title: 'As Effective as Medication',
    content: 'For mild to moderate depression, regular exercise is as effective as antidepressant medication, with a 50% reduction in symptoms. Unlike medication, exercise has positive side effects.',
    source: 'British Journal of Sports Medicine, 2023',
    icon: 'Award'
  },
  {
    id: 'fact-2',
    title: 'Anxiety Reduction',
    content: 'A single bout of exercise reduces anxiety for 4-6 hours. Regular exercise (3x/week) reduces anxiety sensitivity by 50% and is more effective than benzodiazepines long-term.',
    source: 'Journal of Anxiety Disorders',
    icon: 'Shield'
  },
  {
    id: 'fact-3',
    title: 'Dose-Response Relationship',
    content: 'Mental health benefits begin with just 10 minutes of activity. Maximum benefits occur at 30-60 minutes of moderate exercise, 3-5 times per week. More is not always better.',
    source: 'Lancet Psychiatry',
    icon: 'Clock'
  },
  {
    id: 'fact-4',
    title: 'Prevention Power',
    content: 'People who exercise regularly have a 25-30% lower risk of developing depression. Exercise is one of the most powerful preventive interventions known.',
    source: 'JAMA Psychiatry',
    icon: 'Heart'
  },
  {
    id: 'fact-5',
    title: 'Rapid Effects',
    content: 'Mood improvements begin immediately after a single exercise session. Significant reductions in depression symptoms can occur within 4 weeks of starting a program.',
    source: 'Mental Health and Physical Activity Journal',
    icon: 'Zap'
  },
  {
    id: 'fact-6',
    title: 'Brain Structure Changes',
    content: 'Regular aerobic exercise increases gray matter volume in the prefrontal cortex (decision-making) and hippocampus (memory/emotion). These changes are visible on MRI scans.',
    source: 'Neuroscience & Biobehavioral Reviews',
    icon: 'Brain'
  }
]

// ============================================
// EXERCISE TYPES FOR MENTAL HEALTH
// ============================================
export const EXERCISE_TYPES: ExerciseType[] = [
  {
    id: 'aerobic',
    name: 'Aerobic Exercise',
    description: 'Sustained cardiovascular activity that elevates heart rate. The gold standard for mental health benefits.',
    icon: 'Heart',
    color: 'red',
    mentalHealthBenefits: [
      'Strongest evidence for depression reduction (50% symptom decrease)',
      'Increases BDNF more than any other exercise type',
      'Triggers endorphin release ("runner\'s high")',
      'Improves sleep quality significantly',
      'Reduces anxiety sensitivity'
    ],
    bestFor: ['depression', 'anxiety', 'stress', 'sleep'],
    intensity: 'moderate',
    duration: '30-45 minutes',
    frequency: '3-5 times per week',
    examples: ['Brisk walking', 'Jogging/Running', 'Cycling', 'Swimming', 'Dancing', 'Elliptical', 'Rowing'],
    tips: [
      'Start with 10-15 minutes if new to exercise',
      'Aim for 50-70% of max heart rate (moderate intensity)',
      'Outdoor exercise provides additional benefits',
      'Consistency matters more than intensity'
    ]
  },
  {
    id: 'strength',
    name: 'Strength Training',
    description: 'Resistance exercises that build muscle. Increasingly recognized for mental health benefits.',
    icon: 'Dumbbell',
    color: 'orange',
    mentalHealthBenefits: [
      'Reduces depression symptoms by 45% (meta-analysis)',
      'Improves self-efficacy and body image',
      'Increases testosterone (mood and motivation)',
      'Provides sense of accomplishment and control',
      'Reduces anxiety through focused attention'
    ],
    bestFor: ['depression', 'anxiety', 'focus'],
    intensity: 'variable',
    duration: '30-45 minutes',
    frequency: '2-3 times per week',
    examples: ['Weight lifting', 'Bodyweight exercises', 'Resistance bands', 'Kettlebells', 'Machine training'],
    tips: [
      'Focus on major muscle groups',
      'Progressive overload builds confidence',
      'Rest 48 hours between sessions for same muscle group',
      'Compound movements (squats, deadlifts) are most effective'
    ]
  },
  {
    id: 'yoga',
    name: 'Yoga & Mind-Body',
    description: 'Combines physical postures, breathing, and meditation. Uniquely effective for anxiety.',
    icon: 'Flower',
    color: 'purple',
    mentalHealthBenefits: [
      'Reduces cortisol levels by 25%',
      'Activates parasympathetic nervous system (relaxation)',
      'Increases GABA (calming neurotransmitter) by 27%',
      'Improves interoception (body awareness)',
      'Combines physical and mindfulness benefits'
    ],
    bestFor: ['anxiety', 'stress', 'sleep'],
    intensity: 'low',
    duration: '20-60 minutes',
    frequency: '2-4 times per week',
    examples: ['Hatha yoga', 'Vinyasa flow', 'Yin yoga', 'Restorative yoga', 'Tai Chi', 'Qigong'],
    tips: [
      'Hatha and restorative yoga best for anxiety',
      'Focus on breath-synchronized movement',
      'Evening practice improves sleep',
      'No flexibility required to start'
    ]
  },
  {
    id: 'hiit',
    name: 'High-Intensity Interval Training',
    description: 'Short bursts of intense exercise with rest periods. Time-efficient with powerful effects.',
    icon: 'Flame',
    color: 'yellow',
    mentalHealthBenefits: [
      'Rapid mood improvement in just 10-20 minutes',
      'Massive endorphin release',
      'Improves stress resilience through acute stress exposure',
      'Boosts confidence through achievement',
      'Time-efficient for busy schedules'
    ],
    bestFor: ['depression', 'stress', 'focus'],
    intensity: 'high',
    duration: '15-30 minutes',
    frequency: '2-3 times per week',
    examples: ['Sprint intervals', 'Tabata', 'Circuit training', 'Burpees', 'Jump rope intervals'],
    tips: [
      'Start with longer rest periods',
      'Not recommended during acute anxiety',
      'Allow 48 hours recovery between sessions',
      'Build aerobic base first'
    ],
    contraindications: ['Acute anxiety/panic', 'Severe fatigue', 'Beginners without base fitness']
  },
  {
    id: 'outdoor',
    name: 'Outdoor & Nature Exercise',
    description: 'Any physical activity in natural environments. Combines exercise with nature therapy.',
    icon: 'TreePine',
    color: 'green',
    mentalHealthBenefits: [
      'Nature exposure alone reduces cortisol by 16%',
      'Sunlight boosts vitamin D and serotonin',
      '"Green exercise" more effective than indoor exercise',
      'Reduces rumination (repetitive negative thinking)',
      'Improves attention and reduces mental fatigue'
    ],
    bestFor: ['depression', 'anxiety', 'stress', 'focus'],
    intensity: 'variable',
    duration: '20-60 minutes',
    frequency: '3-5 times per week',
    examples: ['Hiking', 'Trail running', 'Outdoor cycling', 'Gardening', 'Beach walking', 'Park workouts'],
    tips: [
      'Even 20 minutes in nature helps',
      'Forest environments are particularly effective',
      'Morning outdoor exercise maximizes circadian benefits',
      'Combine with social activity for added benefit'
    ]
  },
  {
    id: 'social',
    name: 'Social & Team Sports',
    description: 'Group activities that combine exercise with social connection. Addresses isolation.',
    icon: 'Users',
    color: 'blue',
    mentalHealthBenefits: [
      'Combines exercise benefits with social support',
      'Reduces loneliness and isolation',
      'Provides structure and accountability',
      'Creates sense of belonging',
      'Fun factor increases adherence'
    ],
    bestFor: ['depression', 'anxiety', 'stress'],
    intensity: 'variable',
    duration: '30-90 minutes',
    frequency: '1-3 times per week',
    examples: ['Team sports', 'Group fitness classes', 'Running clubs', 'Dance classes', 'Martial arts', 'Tennis/Pickleball'],
    tips: [
      'Start with low-pressure activities',
      'Group classes provide structure',
      'Team sports add accountability',
      'Choose activities you enjoy'
    ]
  },
  {
    id: 'walking',
    name: 'Walking',
    description: 'The most accessible form of exercise. Surprisingly powerful for mental health.',
    icon: 'Footprints',
    color: 'teal',
    mentalHealthBenefits: [
      'Reduces depression risk by 26% (large meta-analysis)',
      'Accessible to almost everyone',
      'Low barrier to entry',
      'Can be done anywhere, anytime',
      'Bilateral movement may have unique brain benefits'
    ],
    bestFor: ['depression', 'anxiety', 'stress', 'sleep'],
    intensity: 'low',
    duration: '30-60 minutes',
    frequency: 'Daily',
    examples: ['Brisk walking', 'Walking meetings', 'Post-meal walks', 'Walking meditation', 'Treadmill walking'],
    tips: [
      'Brisk pace (can talk but slightly breathless) is ideal',
      '10,000 steps is a good target but any increase helps',
      'Morning walks help regulate circadian rhythm',
      'Walking after meals improves blood sugar and mood'
    ]
  }
]

// ============================================
// EXERCISE PRESCRIPTIONS
// ============================================
export const EXERCISE_PRESCRIPTIONS: ExercisePrescription[] = [
  {
    id: 'anxiety-program',
    name: 'Anxiety Relief Exercise Program',
    targetCondition: 'anxiety',
    weeklyPlan: {
      monday: { type: 'aerobic', activity: 'Brisk walking or light jogging', duration: '30 min', intensity: 'Moderate', notes: 'Outdoor if possible' },
      tuesday: { type: 'yoga', activity: 'Gentle yoga or stretching', duration: '20-30 min', intensity: 'Low', notes: 'Focus on breathing' },
      wednesday: { type: 'aerobic', activity: 'Swimming or cycling', duration: '30 min', intensity: 'Moderate', notes: 'Rhythmic activities are calming' },
      thursday: { type: 'rest', activity: 'Rest or gentle walk', duration: '15-20 min', intensity: 'Very low', notes: 'Active recovery' },
      friday: { type: 'strength', activity: 'Light strength training', duration: '25-30 min', intensity: 'Moderate', notes: 'Focus on form, not weight' },
      saturday: { type: 'outdoor', activity: 'Nature walk or hike', duration: '45-60 min', intensity: 'Low-Moderate', notes: 'Green space preferred' },
      sunday: { type: 'yoga', activity: 'Restorative yoga', duration: '30 min', intensity: 'Low', notes: 'Prepare for the week' }
    },
    progressionTips: [
      'Start with 50% of recommended duration if new to exercise',
      'Increase duration by 10% per week',
      'Avoid high-intensity exercise during acute anxiety',
      'Consistency is more important than intensity',
      'Track mood before and after exercise to see patterns'
    ],
    warnings: [
      'Avoid HIIT during panic-prone periods',
      'Stop if exercise increases anxiety significantly',
      'Hydrate well - dehydration can mimic anxiety symptoms',
      'Avoid exercising in very hot environments'
    ]
  },
  {
    id: 'depression-program',
    name: 'Depression Recovery Exercise Program',
    targetCondition: 'depression',
    weeklyPlan: {
      monday: { type: 'aerobic', activity: 'Brisk walking or jogging', duration: '30-40 min', intensity: 'Moderate', notes: 'Morning preferred for energy' },
      tuesday: { type: 'strength', activity: 'Full body strength training', duration: '30 min', intensity: 'Moderate', notes: 'Focus on accomplishment' },
      wednesday: { type: 'aerobic', activity: 'Cycling or elliptical', duration: '30 min', intensity: 'Moderate', notes: 'Can be indoor or outdoor' },
      thursday: { type: 'social', activity: 'Group class or team activity', duration: '45 min', intensity: 'Variable', notes: 'Social connection important' },
      friday: { type: 'aerobic', activity: 'Swimming or dancing', duration: '30 min', intensity: 'Moderate', notes: 'Choose something enjoyable' },
      saturday: { type: 'outdoor', activity: 'Hiking or outdoor activity', duration: '60 min', intensity: 'Moderate', notes: 'Sunlight exposure helps' },
      sunday: { type: 'rest', activity: 'Gentle yoga or stretching', duration: '20 min', intensity: 'Low', notes: 'Active recovery' }
    },
    progressionTips: [
      'Start with just 10 minutes if motivation is low',
      'Action before motivation - don\'t wait to "feel like it"',
      'Schedule exercise like an appointment',
      'Morning exercise can help with energy throughout the day',
      'Celebrate small wins - any movement counts'
    ],
    warnings: [
      'Don\'t use exercise to avoid dealing with emotions',
      'Rest if physically exhausted',
      'Seek help if exercise feels impossible',
      'Avoid overtraining - more is not always better'
    ]
  }
]

// ============================================
// QUICK START TIPS
// ============================================
export const QUICK_START_TIPS = [
  {
    title: 'Start Small',
    tip: 'Begin with just 10 minutes. Research shows even brief exercise improves mood. You can always do more.',
    icon: 'Timer'
  },
  {
    title: 'Morning Movement',
    tip: 'Exercise in the morning when possible. It regulates circadian rhythm, boosts energy, and ensures it gets done.',
    icon: 'Sunrise'
  },
  {
    title: 'Find Your Joy',
    tip: 'The best exercise is one you\'ll actually do. Enjoyment predicts adherence better than effectiveness.',
    icon: 'Smile'
  },
  {
    title: 'Outdoor Advantage',
    tip: 'Exercise outdoors when possible. Nature exposure amplifies mental health benefits by 50%.',
    icon: 'TreePine'
  },
  {
    title: 'Social Support',
    tip: 'Exercise with others or join a class. Social connection adds accountability and additional mental health benefits.',
    icon: 'Users'
  },
  {
    title: 'Track Progress',
    tip: 'Keep an exercise log noting mood before and after. Seeing the pattern reinforces the habit.',
    icon: 'LineChart'
  }
]

// ============================================
// BARRIERS AND SOLUTIONS
// ============================================
export const EXERCISE_BARRIERS = [
  {
    barrier: 'No motivation / Too depressed',
    solutions: [
      'Start with just 5 minutes - action creates motivation',
      'Commit to putting on workout clothes only',
      'Use the "2-minute rule" - just start',
      'Exercise with a friend for accountability',
      'Remember: you never regret a workout'
    ]
  },
  {
    barrier: 'No time',
    solutions: [
      '10-minute sessions still provide benefits',
      'Break into 3 x 10-minute sessions throughout day',
      'Walk during lunch or phone calls',
      'Wake up 20 minutes earlier',
      'Replace some screen time with movement'
    ]
  },
  {
    barrier: 'Too anxious to exercise',
    solutions: [
      'Start with gentle walking or yoga',
      'Exercise at home to avoid gym anxiety',
      'Use guided workout videos',
      'Focus on breathing during exercise',
      'Avoid high-intensity until comfortable'
    ]
  },
  {
    barrier: 'Physical limitations',
    solutions: [
      'Chair exercises are effective',
      'Swimming is low-impact',
      'Focus on what you CAN do',
      'Consult a physical therapist',
      'Any movement is better than none'
    ]
  },
  {
    barrier: 'Weather / No gym access',
    solutions: [
      'Home workout videos (YouTube has thousands)',
      'Bodyweight exercises need no equipment',
      'Indoor walking (mall, stairs)',
      'Dance in your living room',
      'Resistance bands are portable and cheap'
    ]
  }
]

// Helper functions
export function getExerciseTypeById(id: string): ExerciseType | undefined {
  return EXERCISE_TYPES.find(e => e.id === id)
}

export function getExercisesByCondition(condition: 'anxiety' | 'depression' | 'stress' | 'sleep' | 'focus'): ExerciseType[] {
  return EXERCISE_TYPES.filter(e => e.bestFor.includes(condition))
}

export function getPrescriptionByCondition(condition: 'anxiety' | 'depression'): ExercisePrescription | undefined {
  return EXERCISE_PRESCRIPTIONS.find(p => p.targetCondition === condition || p.targetCondition === 'both')
}
