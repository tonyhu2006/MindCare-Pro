/**
 * Personalized Intervention Plan Generator
 * Based on GAD-7, PHQ-9, and PSS-10 assessment results
 */

export type InterventionCategory = 'cbt' | 'grounding' | 'breathing' | 'meditation' | 'sport' | 'nutrition'
export type Severity = 'minimal' | 'mild' | 'moderate' | 'severe'
export type Condition = 'anxiety' | 'depression' | 'stress'
export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export interface AssessmentScores {
  gad7?: number
  phq9?: number
  pss10?: number
}

export interface InterventionActivity {
  id: string
  category: InterventionCategory
  name: string
  nameCn: string
  description: string
  descriptionCn: string
  duration: number
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  targetConditions: Condition[]
  instructions: string[]
  instructionsCn: string[]
  tips: string[]
  tipsCn: string[]
  icon: string
}

export interface DailyPlanItem {
  timeSlot: 'morning' | 'afternoon' | 'evening' | 'anytime'
  activity: InterventionActivity
  completed: boolean
  completedAt?: string
  notes?: string
}

export interface DailyPlan {
  day: DayOfWeek
  date: string
  items: DailyPlanItem[]
  overallCompleted: boolean
}

export interface WeeklyPlan {
  weekNumber: number
  startDate: string
  endDate: string
  days: DailyPlan[]
  goals: string[]
  goalsCn: string[]
  focusAreas: InterventionCategory[]
}

export interface PersonalizedPlan {
  id: string
  createdAt: string
  assessmentScores: AssessmentScores
  severityLevels: { anxiety: Severity; depression: Severity; stress: Severity }
  primaryConcern: Condition | null
  weeklyPlans: WeeklyPlan[]
  currentWeek: number
  currentDay: number
  overallProgress: number
  completedActivities: number
  totalActivities: number
}

export interface PlanProgress {
  planId: string
  weekProgress: number[]
  categoryProgress: Record<InterventionCategory, number>
  streakDays: number
  totalMinutes: number
  completedDays: number
  totalDays: number
  achievements: string[]
}

// ============ Intervention Activities Database ============

export const INTERVENTION_ACTIVITIES: InterventionActivity[] = [
  // CBT Activities
  {
    id: 'cbt-thought-record', category: 'cbt', name: 'Thought Record', nameCn: '思维记录',
    description: 'Identify and challenge negative automatic thoughts', descriptionCn: '识别和挑战负面自动思维',
    duration: 15, difficulty: 'beginner', targetConditions: ['anxiety', 'depression'],
    instructions: ['Identify the triggering situation', 'Write down automatic thoughts', 'Identify emotions (0-100)', 'Find cognitive distortions', 'Generate balanced thoughts', 'Re-rate emotions'],
    instructionsCn: ['识别触发情境', '写下自动思维', '识别情绪(0-100)', '找出认知扭曲', '产生平衡想法', '重新评估情绪'],
    tips: ['Start with recent situations', 'Be specific', 'Practice daily'], tipsCn: ['从最近情境开始', '具体描述', '每天练习'], icon: 'FileText'
  },
  {
    id: 'cbt-behavioral-activation', category: 'cbt', name: 'Behavioral Activation', nameCn: '行为激活',
    description: 'Schedule meaningful activities to improve mood', descriptionCn: '安排有意义的活动改善情绪',
    duration: 30, difficulty: 'beginner', targetConditions: ['depression'],
    instructions: ['List enjoyable activities', 'Rate pleasure/mastery (1-10)', 'Schedule one activity today', 'Complete even if unmotivated', 'Record before/after feelings', 'Increase frequency gradually'],
    instructionsCn: ['列出喜欢的活动', '评估愉悦/掌控感(1-10)', '今天安排一项活动', '即使没动力也完成', '记录前后感受', '逐渐增加频率'],
    tips: ['Start small', 'Action before motivation', 'Mix activities'], tipsCn: ['从小处开始', '行动先于动力', '混合活动'], icon: 'Calendar'
  },
  {
    id: 'cbt-worry-time', category: 'cbt', name: 'Scheduled Worry Time', nameCn: '计划担忧时间',
    description: 'Contain worry by scheduling specific time', descriptionCn: '通过安排特定时间控制担忧',
    duration: 20, difficulty: 'intermediate', targetConditions: ['anxiety', 'stress'],
    instructions: ['Choose 20-min daily worry period', 'Write worries when they arise', 'Postpone to worry time', 'Review worry list during time', 'Decide: actionable or not?', 'Make plan or practice acceptance'],
    instructionsCn: ['选择每天20分钟担忧时段', '担忧出现时写下', '推迟到担忧时间', '在时间内回顾清单', '决定：可行动否？', '制定计划或练习接受'],
    tips: ['Avoid before bed', 'Keep notebook handy', 'Be consistent'], tipsCn: ['避免睡前', '随身带笔记本', '保持一致'], icon: 'Clock'
  },
  // Grounding Activities
  {
    id: 'grounding-5-4-3-2-1', category: 'grounding', name: '5-4-3-2-1 Technique', nameCn: '5-4-3-2-1技术',
    description: 'Use five senses to ground in present', descriptionCn: '使用五感扎根当下',
    duration: 5, difficulty: 'beginner', targetConditions: ['anxiety', 'stress'],
    instructions: ['Name 5 things you SEE', 'Name 4 things you TOUCH', 'Name 3 things you HEAR', 'Name 2 things you SMELL', 'Name 1 thing you TASTE', 'Take deep breath'],
    instructionsCn: ['说出5样能看到的', '说出4样能触摸的', '说出3种能听到的', '说出2种能闻到的', '说出1种能尝到的', '深呼吸'],
    tips: ['Speak aloud if possible', 'Use when anxious', 'Can do anywhere'], tipsCn: ['可能的话大声说', '焦虑时使用', '任何地方都可以'], icon: 'Eye'
  },
  {
    id: 'grounding-body-scan', category: 'grounding', name: 'Body Scan', nameCn: '身体扫描',
    description: 'Focus attention on body parts systematically', descriptionCn: '系统地关注身体各部位',
    duration: 10, difficulty: 'beginner', targetConditions: ['anxiety', 'stress'],
    instructions: ['Sit or lie comfortably', 'Close eyes, breathe deeply', 'Focus on head top', 'Move attention down body', 'Notice sensations without judgment', 'End at feet, full-body breath'],
    instructionsCn: ['舒适坐或躺', '闭眼深呼吸', '关注头顶', '向下移动注意力', '不评判地注意感觉', '在脚部结束，全身呼吸'],
    tips: ['Practice in quiet space', 'Gently return focus', 'Good before sleep'], tipsCn: ['安静空间练习', '轻轻回到专注', '睡前很好'], icon: 'User'
  },
  // Breathing Activities
  {
    id: 'breathing-4-7-8', category: 'breathing', name: '4-7-8 Breathing', nameCn: '4-7-8呼吸法',
    description: 'Calming breath pattern for relaxation', descriptionCn: '平静放松的呼吸模式',
    duration: 5, difficulty: 'beginner', targetConditions: ['anxiety', 'stress'],
    instructions: ['Sit with back straight', 'Tongue behind upper teeth', 'Exhale completely', 'Inhale through nose 4 counts', 'Hold breath 7 counts', 'Exhale through mouth 8 counts', 'Repeat 4 cycles'],
    instructionsCn: ['背部挺直坐', '舌尖在上牙后', '完全呼气', '鼻子吸气4拍', '屏住7拍', '嘴巴呼气8拍', '重复4个周期'],
    tips: ['Practice twice daily', 'Great for sleep', 'Start fewer cycles if dizzy'], tipsCn: ['每天练习两次', '助眠', '头晕可减少周期'], icon: 'Wind'
  },
  {
    id: 'breathing-box', category: 'breathing', name: 'Box Breathing', nameCn: '方形呼吸',
    description: 'Equal-length breathing for stress management', descriptionCn: '等长呼吸管理压力',
    duration: 5, difficulty: 'beginner', targetConditions: ['anxiety', 'stress'],
    instructions: ['Sit upright comfortably', 'Exhale all air', 'Inhale 4 counts', 'Hold 4 counts', 'Exhale 4 counts', 'Hold empty 4 counts', 'Repeat 4-5 cycles'],
    instructionsCn: ['舒适坐直', '呼出所有空气', '吸气4拍', '屏住4拍', '呼气4拍', '空屏4拍', '重复4-5周期'],
    tips: ['Visualize tracing box', 'Use before stress', 'Can extend counts'], tipsCn: ['想象描绘方形', '压力前使用', '可延长拍数'], icon: 'Square'
  },
  // Meditation Activities
  {
    id: 'meditation-mindfulness', category: 'meditation', name: 'Mindfulness Meditation', nameCn: '正念冥想',
    description: 'Present-moment awareness without judgment', descriptionCn: '不带评判的当下觉察',
    duration: 15, difficulty: 'beginner', targetConditions: ['anxiety', 'depression', 'stress'],
    instructions: ['Find quiet comfortable place', 'Set timer', 'Close eyes, focus on breath', 'Notice breathing sensations', 'Acknowledge thoughts without judgment', 'Return focus to breath', 'Slowly open eyes'],
    instructionsCn: ['找安静舒适的地方', '设置计时器', '闭眼专注呼吸', '注意呼吸感觉', '不评判地承认想法', '回到呼吸', '慢慢睁眼'],
    tips: ['Start with 5 minutes', 'Consistency over duration', 'Use app for guidance'], tipsCn: ['从5分钟开始', '一致性比时长重要', '用APP指导'], icon: 'Sparkles'
  },
  {
    id: 'meditation-gratitude', category: 'meditation', name: 'Gratitude Meditation', nameCn: '感恩冥想',
    description: 'Focus on appreciation to improve mood', descriptionCn: '专注感激改善情绪',
    duration: 10, difficulty: 'beginner', targetConditions: ['depression', 'stress'],
    instructions: ['Sit quietly, breathe deeply', 'Think of 3 grateful things', 'Feel gratitude in body', 'Notice where you feel it', 'Expand feeling throughout body', 'Set intention to notice more'],
    instructionsCn: ['安静坐着深呼吸', '想3件感激的事', '在身体感受感激', '注意在哪里感受到', '将感觉扩展全身', '设定注意更多的意图'],
    tips: ['Include small things', 'Write after meditation', 'Morning practice best'], tipsCn: ['包括小事', '冥想后写下', '早上练习最佳'], icon: 'Star'
  },
  // Sport Activities
  {
    id: 'sport-walking', category: 'sport', name: 'Mindful Walking', nameCn: '正念步行',
    description: 'Combine walking with mindfulness', descriptionCn: '将步行与正念结合',
    duration: 20, difficulty: 'beginner', targetConditions: ['depression', 'anxiety', 'stress'],
    instructions: ['Choose safe pleasant route', 'Walk at comfortable pace', 'Focus on feet touching ground', 'Notice leg and arm movement', 'Pay attention to surroundings', 'Return to sensations when distracted', 'End with stillness'],
    instructionsCn: ['选择安全愉快路线', '舒适速度步行', '专注脚触地', '注意腿臂运动', '注意周围环境', '分心时回到感觉', '以静止结束'],
    tips: ['Leave phone behind', 'Walk in nature if possible', 'Can do at lunch'], tipsCn: ['把手机留下', '尽量在自然中', '午休可以做'], icon: 'Footprints'
  },
  {
    id: 'sport-stretching', category: 'sport', name: 'Gentle Stretching', nameCn: '温和拉伸',
    description: 'Release physical tension from stress', descriptionCn: '释放压力带来的身体紧张',
    duration: 15, difficulty: 'beginner', targetConditions: ['anxiety', 'stress'],
    instructions: ['Neck rolls - circle head slowly', 'Shoulder shrugs - raise and release', 'Arm stretches - overhead and sides', 'Seated twist - rotate torso', 'Forward fold - bend from hips', 'Hold each 15-30 seconds', 'Breathe deeply throughout'],
    instructionsCn: ['颈部转圈-慢慢转头', '耸肩-抬起放松', '手臂拉伸-向上和两侧', '坐姿扭转-旋转躯干', '前屈-从臀部弯曲', '每个保持15-30秒', '全程深呼吸'],
    tips: ['Never stretch to pain', 'Great for desk workers', 'Do morning and evening'], tipsCn: ['不要拉伸到疼痛', '适合办公室工作者', '早晚进行'], icon: 'Dumbbell'
  },
  // Nutrition Activities
  {
    id: 'nutrition-mindful-eating', category: 'nutrition', name: 'Mindful Eating', nameCn: '正念饮食',
    description: 'Eat with full attention', descriptionCn: '全神贯注地进食',
    duration: 20, difficulty: 'beginner', targetConditions: ['stress', 'anxiety'],
    instructions: ['Choose small portion', 'Observe food - colors, textures, smells', 'Take small bite, chew slowly', 'Notice flavors and textures', 'Put utensils down between bites', 'Notice hunger/fullness signals'],
    instructionsCn: ['选择小份食物', '观察食物-颜色、质地、气味', '小口慢嚼', '注意味道和质地', '每口之间放下餐具', '注意饥饿/饱腹信号'],
    tips: ['Start with one meal', 'No screens while eating', 'Appreciate your food'], tipsCn: ['从一餐开始', '吃饭时不看屏幕', '感激你的食物'], icon: 'Utensils'
  },
  {
    id: 'nutrition-hydration', category: 'nutrition', name: 'Hydration Check', nameCn: '水分检查',
    description: 'Ensure adequate water intake for brain health', descriptionCn: '确保足够的水分摄入促进大脑健康',
    duration: 5, difficulty: 'beginner', targetConditions: ['anxiety', 'depression', 'stress'],
    instructions: ['Check current hydration level', 'Drink a full glass of water', 'Set reminder for next hour', 'Track daily water intake', 'Aim for 8 glasses daily', 'Notice energy levels'],
    instructionsCn: ['检查当前水分水平', '喝一整杯水', '设置下一小时提醒', '追踪每日饮水量', '目标每天8杯', '注意能量水平'],
    tips: ['Keep water bottle nearby', 'Add lemon for flavor', 'Drink before meals'], tipsCn: ['随身带水瓶', '加柠檬调味', '餐前喝水'], icon: 'Droplet'
  }
]

// ============ Severity Calculation ============

export function calculateSeverity(scores: AssessmentScores): { anxiety: Severity; depression: Severity; stress: Severity } {
  const anxiety: Severity = !scores.gad7 ? 'minimal' : scores.gad7 <= 4 ? 'minimal' : scores.gad7 <= 9 ? 'mild' : scores.gad7 <= 14 ? 'moderate' : 'severe'
  const depression: Severity = !scores.phq9 ? 'minimal' : scores.phq9 <= 4 ? 'minimal' : scores.phq9 <= 9 ? 'mild' : scores.phq9 <= 14 ? 'moderate' : 'severe'
  const stress: Severity = !scores.pss10 ? 'minimal' : scores.pss10 <= 13 ? 'minimal' : scores.pss10 <= 26 ? 'mild' : 'moderate'
  return { anxiety, depression, stress }
}

export function getPrimaryConcern(severities: { anxiety: Severity; depression: Severity; stress: Severity }): Condition | null {
  const severityOrder: Severity[] = ['severe', 'moderate', 'mild', 'minimal']
  const conditions: { condition: Condition; severity: Severity }[] = [
    { condition: 'anxiety', severity: severities.anxiety },
    { condition: 'depression', severity: severities.depression },
    { condition: 'stress', severity: severities.stress }
  ]
  for (const sev of severityOrder) {
    const found = conditions.find(c => c.severity === sev)
    if (found && found.severity !== 'minimal') return found.condition
  }
  return null
}

// ============ Plan Generation ============

export function selectActivitiesForCondition(condition: Condition, severity: Severity): InterventionActivity[] {
  const activities = INTERVENTION_ACTIVITIES.filter(a => a.targetConditions.includes(condition))
  if (severity === 'minimal') return activities.filter(a => a.difficulty === 'beginner').slice(0, 2)
  if (severity === 'mild') return activities.filter(a => a.difficulty === 'beginner').slice(0, 4)
  if (severity === 'moderate') return activities.slice(0, 6)
  return activities.slice(0, 8)
}

export function generateDailyPlan(day: DayOfWeek, activities: InterventionActivity[], date: string): DailyPlan {
  const timeSlots: ('morning' | 'afternoon' | 'evening')[] = ['morning', 'afternoon', 'evening']
  const items: DailyPlanItem[] = activities.slice(0, 3).map((activity, i) => ({
    timeSlot: timeSlots[i % 3],
    activity,
    completed: false
  }))
  return { day, date, items, overallCompleted: false }
}

export function generateWeeklyPlan(weekNumber: number, startDate: string, scores: AssessmentScores): WeeklyPlan {
  const severities = calculateSeverity(scores)
  const primaryConcern = getPrimaryConcern(severities)
  const days: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  
  // Select activities based on all conditions
  const allActivities: InterventionActivity[] = []
  if (severities.anxiety !== 'minimal') allActivities.push(...selectActivitiesForCondition('anxiety', severities.anxiety))
  if (severities.depression !== 'minimal') allActivities.push(...selectActivitiesForCondition('depression', severities.depression))
  if (severities.stress !== 'minimal') allActivities.push(...selectActivitiesForCondition('stress', severities.stress))
  
  // Remove duplicates
  const uniqueActivities = allActivities.filter((a, i, arr) => arr.findIndex(x => x.id === a.id) === i)
  
  // Generate daily plans
  const dailyPlans: DailyPlan[] = days.map((day, i) => {
    const date = new Date(startDate)
    date.setDate(date.getDate() + i)
    const dayActivities = uniqueActivities.slice(i % uniqueActivities.length, (i % uniqueActivities.length) + 3)
    return generateDailyPlan(day, dayActivities.length > 0 ? dayActivities : INTERVENTION_ACTIVITIES.slice(0, 3), date.toISOString().split('T')[0])
  })

  const focusAreas: InterventionCategory[] = [...new Set(uniqueActivities.map(a => a.category))]
  
  return {
    weekNumber,
    startDate,
    endDate: new Date(new Date(startDate).getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    days: dailyPlans,
    goals: [`Focus on ${primaryConcern || 'overall wellness'}`, 'Complete at least 3 activities daily', 'Track your progress'],
    goalsCn: [`专注于${primaryConcern === 'anxiety' ? '焦虑' : primaryConcern === 'depression' ? '抑郁' : primaryConcern === 'stress' ? '压力' : '整体健康'}`, '每天至少完成3项活动', '追踪你的进度'],
    focusAreas
  }
}

export function generatePersonalizedPlan(scores: AssessmentScores): PersonalizedPlan {
  const severities = calculateSeverity(scores)
  const primaryConcern = getPrimaryConcern(severities)
  const today = new Date()
  
  // Generate 4 weeks of plans
  const weeklyPlans: WeeklyPlan[] = []
  for (let i = 0; i < 4; i++) {
    const weekStart = new Date(today)
    weekStart.setDate(weekStart.getDate() + i * 7)
    weeklyPlans.push(generateWeeklyPlan(i + 1, weekStart.toISOString().split('T')[0], scores))
  }
  
  const totalActivities = weeklyPlans.reduce((sum, w) => sum + w.days.reduce((s, d) => s + d.items.length, 0), 0)
  
  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    assessmentScores: scores,
    severityLevels: severities,
    primaryConcern,
    weeklyPlans,
    currentWeek: 1,
    currentDay: 1,
    overallProgress: 0,
    completedActivities: 0,
    totalActivities
  }
}

// ============ Category Info ============

export const CATEGORY_INFO: Record<InterventionCategory, { name: string; nameCn: string; icon: string; color: string; description: string }> = {
  cbt: { name: 'CBT', nameCn: '认知行为疗法', icon: 'Brain', color: 'orange', description: 'Challenge and change unhelpful thoughts' },
  grounding: { name: 'Grounding', nameCn: '接地技术', icon: 'Anchor', color: 'green', description: 'Stay present and connected' },
  breathing: { name: 'Breathing', nameCn: '呼吸练习', icon: 'Wind', color: 'blue', description: 'Calm your nervous system' },
  meditation: { name: 'Meditation', nameCn: '冥想', icon: 'Sparkles', color: 'purple', description: 'Cultivate mindfulness and peace' },
  sport: { name: 'Sport', nameCn: '运动', icon: 'Dumbbell', color: 'red', description: 'Move your body for mental health' },
  nutrition: { name: 'Nutrition', nameCn: '营养', icon: 'Utensils', color: 'teal', description: 'Nourish your brain' }
}
