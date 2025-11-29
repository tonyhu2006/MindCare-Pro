/**
 * Standard Assessment Treatment Protocols - DYNAMIC GENERATION SYSTEM
 * For GAD-7, PHQ-9, and PSS-10 assessments
 */

export type AssessmentType = 'GAD-7' | 'PHQ-9' | 'PSS-10'
export type SeverityLevel = 'minimal' | 'mild' | 'moderate' | 'severe' | 'very_severe'
export type TreatmentCategory = 'anxiety' | 'depression' | 'stress' | 'general'

export interface TreatmentProtocol {
  id: string
  name: string
  nameCn: string
  description: string
  descriptionCn: string
  steps: string[]
  stepsCn: string[]
  duration: string
  durationCn: string
  effectiveness: string
  effectivenessCn: string
  targetCategories: TreatmentCategory[]
  severityRange: { min: SeverityLevel; max: SeverityLevel }
  priority: number
  tags: string[]
  professionalGuidanceRecommended?: boolean
}

export interface DynamicTreatmentResult {
  protocols: TreatmentProtocol[]
  summary: string
  summaryCn: string
  severityLevel: SeverityLevel
  primaryConcern: TreatmentCategory | null
  professionalHelpRecommended: boolean
}

// Severity calculation utilities
const SEVERITY_ORDER: SeverityLevel[] = ['minimal', 'mild', 'moderate', 'severe', 'very_severe']

export function getGAD7Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal'
  if (score <= 9) return 'mild'
  if (score <= 14) return 'moderate'
  return 'severe'
}

export function getPHQ9Severity(score: number): SeverityLevel {
  if (score <= 4) return 'minimal'
  if (score <= 9) return 'mild'
  if (score <= 14) return 'moderate'
  if (score <= 19) return 'severe'
  return 'very_severe'
}

export function getPSS10Severity(score: number): SeverityLevel {
  if (score <= 13) return 'minimal'
  if (score <= 26) return 'moderate'
  return 'severe'
}

// Treatment Protocol Library
export const TREATMENT_PROTOCOL_LIBRARY: TreatmentProtocol[] = [
  // ANXIETY PROTOCOLS (GAD-7)
  {
    id: 'anx-cbt',
    name: 'Cognitive Restructuring for Anxiety',
    nameCn: '焦虑认知重构',
    description: 'Identify and challenge anxious thought patterns using evidence-based cognitive techniques.',
    descriptionCn: '使用循证认知技术识别和挑战焦虑思维模式。',
    steps: [
      '1. Identify the anxious thought when anxiety rises',
      '2. Write down the thought and rate anxiety (0-10)',
      '3. Examine evidence FOR and AGAINST the thought',
      '4. Identify cognitive distortions (catastrophizing, mind-reading)',
      '5. Create a balanced, realistic alternative thought',
      '6. Re-rate your anxiety after the exercise'
    ],
    stepsCn: [
      '1. 当焦虑上升时识别焦虑想法',
      '2. 写下想法并评估焦虑程度（0-10）',
      '3. 检查支持和反对该想法的证据',
      '4. 识别认知扭曲（灾难化、读心术）',
      '5. 创建平衡、现实的替代想法',
      '6. 练习后重新评估焦虑程度'
    ],
    duration: '6-12 weeks daily practice',
    durationCn: '每日练习6-12周',
    effectiveness: '60-80% reduction in anxiety',
    effectivenessCn: '焦虑减少60-80%',
    targetCategories: ['anxiety'],
    severityRange: { min: 'mild', max: 'severe' },
    priority: 1,
    tags: ['cognitive', 'evidence-based']
  },
  {
    id: 'anx-breathing',
    name: 'Diaphragmatic Breathing',
    nameCn: '腹式呼吸',
    description: 'Activate parasympathetic nervous system to reduce physical anxiety.',
    descriptionCn: '激活副交感神经系统减少身体焦虑。',
    steps: [
      '1. Sit or lie comfortably, hand on belly',
      '2. Breathe in slowly through nose for 4 counts',
      '3. Feel belly rise (chest stays still)',
      '4. Hold for 2 counts',
      '5. Exhale slowly through mouth for 6 counts',
      '6. Repeat 5-10 cycles, 3 times daily'
    ],
    stepsCn: [
      '1. 舒适地坐着或躺着，手放在腹部',
      '2. 通过鼻子缓慢吸气4秒',
      '3. 感觉腹部上升（胸部保持静止）',
      '4. 屏住呼吸2秒',
      '5. 通过嘴巴缓慢呼气6秒',
      '6. 重复5-10个循环，每天3次'
    ],
    duration: '2-4 weeks to establish',
    durationCn: '2-4周建立习惯',
    effectiveness: 'Reduces panic 40-60% within minutes',
    effectivenessCn: '几分钟内减少恐慌40-60%',
    targetCategories: ['anxiety', 'stress'],
    severityRange: { min: 'minimal', max: 'severe' },
    priority: 2,
    tags: ['somatic', 'immediate-relief']
  },
  {
    id: 'anx-grounding',
    name: '5-4-3-2-1 Grounding',
    nameCn: '5-4-3-2-1接地技术',
    description: 'Interrupt anxiety spirals by engaging senses.',
    descriptionCn: '通过调动感官打断焦虑螺旋。',
    steps: [
      '1. Pause and take a slow breath',
      '2. Name 5 things you can SEE',
      '3. Name 4 things you can TOUCH',
      '4. Name 3 things you can HEAR',
      '5. Name 2 things you can SMELL',
      '6. Name 1 thing you can TASTE'
    ],
    stepsCn: [
      '1. 暂停并缓慢呼吸',
      '2. 说出5样你能看到的东西',
      '3. 说出4样你能触摸的东西',
      '4. 说出3种你能听到的声音',
      '5. 说出2种你能闻到的气味',
      '6. 说出1种你能尝到的味道'
    ],
    duration: '2-5 minutes per use',
    durationCn: '每次2-5分钟',
    effectiveness: 'Reduces acute anxiety 60-80%',
    effectivenessCn: '减少急性焦虑60-80%',
    targetCategories: ['anxiety'],
    severityRange: { min: 'mild', max: 'severe' },
    priority: 3,
    tags: ['grounding', 'immediate-relief']
  },
  {
    id: 'anx-worry-time',
    name: 'Worry Time Scheduling',
    nameCn: '担忧时间安排',
    description: 'Contain worry to specific time periods.',
    descriptionCn: '将担忧限制在特定时间段。',
    steps: [
      '1. Schedule 15-30 min "worry time" daily (not before bed)',
      '2. When worries arise, write them down briefly',
      '3. Tell yourself "I\'ll think about this during worry time"',
      '4. During worry time, review list and worry intentionally',
      '5. For each: Can I act? If yes, plan. If no, let go',
      '6. When time is up, do a pleasant activity'
    ],
    stepsCn: [
      '1. 每天安排15-30分钟"担忧时间"（不要在睡前）',
      '2. 当担忧出现时，简要写下来',
      '3. 告诉自己"我会在担忧时间思考这个"',
      '4. 在担忧时间，审查清单并有意识地担忧',
      '5. 对每个担忧：能行动吗？能则计划，不能则放下',
      '6. 时间到后，做一项愉快的活动'
    ],
    duration: '4-8 weeks',
    durationCn: '4-8周',
    effectiveness: 'Reduces worry frequency 50-70%',
    effectivenessCn: '减少担忧频率50-70%',
    targetCategories: ['anxiety'],
    severityRange: { min: 'mild', max: 'moderate' },
    priority: 4,
    tags: ['cognitive', 'behavioral']
  },
  {
    id: 'anx-exposure',
    name: 'Graduated Exposure',
    nameCn: '渐进暴露',
    description: 'Systematically face feared situations to reduce anxiety.',
    descriptionCn: '系统地面对恐惧情境以减少焦虑。',
    steps: [
      '1. Create fear hierarchy (list fears 0-100 intensity)',
      '2. Start with lowest-rated fear (around 20-30)',
      '3. Expose yourself until anxiety decreases 50%',
      '4. Stay in situation - don\'t escape when anxious',
      '5. Repeat until no significant anxiety',
      '6. Move to next item on hierarchy'
    ],
    stepsCn: [
      '1. 创建恐惧等级表（0-100强度）',
      '2. 从最低评级的恐惧开始（约20-30）',
      '3. 暴露直到焦虑减少50%',
      '4. 留在情境中——焦虑时不要逃避',
      '5. 重复直到不再有明显焦虑',
      '6. 进入等级表的下一项'
    ],
    duration: '8-16 weeks',
    durationCn: '8-16周',
    effectiveness: '80-90% success for phobias',
    effectivenessCn: '恐惧症成功率80-90%',
    targetCategories: ['anxiety'],
    severityRange: { min: 'moderate', max: 'severe' },
    priority: 5,
    tags: ['behavioral', 'exposure'],
    professionalGuidanceRecommended: true
  },
  // DEPRESSION PROTOCOLS (PHQ-9)
  {
    id: 'dep-behavioral-activation',
    name: 'Behavioral Activation',
    nameCn: '行为激活',
    description: 'Break depression cycle by scheduling meaningful activities.',
    descriptionCn: '通过安排有意义的活动打破抑郁循环。',
    steps: [
      '1. Track daily activities and mood for one week',
      '2. Identify activities that give pleasure or accomplishment',
      '3. Schedule at least one pleasant activity daily',
      '4. Start small - even 5-10 minutes counts',
      '5. Do the activity even if you don\'t feel like it',
      '6. Notice and record how you feel after'
    ],
    stepsCn: [
      '1. 追踪一周的日常活动和情绪',
      '2. 识别带来快乐或成就感的活动',
      '3. 每天至少安排一项愉快的活动',
      '4. 从小处开始——5-10分钟也算',
      '5. 即使不想做也要做',
      '6. 注意并记录活动后的感受'
    ],
    duration: '6-12 weeks',
    durationCn: '6-12周',
    effectiveness: 'As effective as antidepressants for mild-moderate',
    effectivenessCn: '对轻中度抑郁与抗抑郁药同样有效',
    targetCategories: ['depression'],
    severityRange: { min: 'mild', max: 'severe' },
    priority: 1,
    tags: ['behavioral', 'evidence-based']
  },
  {
    id: 'dep-cognitive',
    name: 'Cognitive Therapy for Depression',
    nameCn: '抑郁认知疗法',
    description: 'Challenge negative thinking patterns that maintain depression.',
    descriptionCn: '挑战维持抑郁的负面思维模式。',
    steps: [
      '1. Notice automatic negative thoughts when mood drops',
      '2. Write down thought, situation, and emotion',
      '3. Identify cognitive distortion (all-or-nothing, overgeneralization)',
      '4. Ask: What evidence supports/contradicts this?',
      '5. Ask: What would I tell a friend?',
      '6. Generate a more balanced perspective'
    ],
    stepsCn: [
      '1. 当情绪低落时注意自动负面想法',
      '2. 写下想法、情境和情绪',
      '3. 识别认知扭曲（全或无、过度概括）',
      '4. 问：什么证据支持/反驳这个？',
      '5. 问：我会对朋友说什么？',
      '6. 产生更平衡的观点'
    ],
    duration: '8-16 weeks',
    durationCn: '8-16周',
    effectiveness: '50-70% response rate',
    effectivenessCn: '反应率50-70%',
    targetCategories: ['depression'],
    severityRange: { min: 'mild', max: 'severe' },
    priority: 2,
    tags: ['cognitive', 'evidence-based']
  },
  {
    id: 'dep-self-compassion',
    name: 'Self-Compassion Practice',
    nameCn: '自我关怀练习',
    description: 'Develop kinder relationship with yourself.',
    descriptionCn: '发展与自己更友善的关系。',
    steps: [
      '1. Notice when you are being self-critical',
      '2. Pause and acknowledge suffering ("This is hard")',
      '3. Remind yourself suffering is part of being human',
      '4. Place hand on heart as gesture of care',
      '5. Ask: What do I need right now?',
      '6. Speak to yourself as you would to a good friend'
    ],
    stepsCn: [
      '1. 注意你何时在自我批评',
      '2. 暂停并承认痛苦（"这很难"）',
      '3. 提醒自己痛苦是人类的一部分',
      '4. 把手放在心口作为关怀姿态',
      '5. 问：我现在需要什么？',
      '6. 像对待好朋友一样对自己说话'
    ],
    duration: '4-8 weeks',
    durationCn: '4-8周',
    effectiveness: 'Reduces depression 30-50%',
    effectivenessCn: '减少抑郁30-50%',
    targetCategories: ['depression', 'anxiety'],
    severityRange: { min: 'minimal', max: 'moderate' },
    priority: 3,
    tags: ['mindfulness', 'emotional-regulation']
  },
  {
    id: 'dep-exercise',
    name: 'Exercise for Depression',
    nameCn: '运动抗抑郁',
    description: 'Use physical activity to improve mood and energy.',
    descriptionCn: '使用身体活动改善情绪和能量。',
    steps: [
      '1. Choose an activity you can tolerate (walking is fine)',
      '2. Start with just 10 minutes, 3 times per week',
      '3. Schedule exercise at the same time each day',
      '4. Exercise even when you don\'t feel motivated',
      '5. Gradually increase to 30 minutes, 5 times per week',
      '6. Notice mood changes before and after'
    ],
    stepsCn: [
      '1. 选择你能接受的活动（散步就可以）',
      '2. 从每周3次，每次10分钟开始',
      '3. 每天在同一时间安排运动',
      '4. 即使没有动力也要运动',
      '5. 逐渐增加到每周5次，每次30分钟',
      '6. 注意运动前后的情绪变化'
    ],
    duration: '4-8 weeks to see benefits',
    durationCn: '4-8周见效',
    effectiveness: 'As effective as medication for mild-moderate',
    effectivenessCn: '对轻中度与药物同样有效',
    targetCategories: ['depression', 'anxiety', 'stress'],
    severityRange: { min: 'minimal', max: 'moderate' },
    priority: 4,
    tags: ['exercise', 'lifestyle']
  },
  {
    id: 'dep-social',
    name: 'Social Connection Protocol',
    nameCn: '社交连接方案',
    description: 'Combat isolation by rebuilding social connections.',
    descriptionCn: '通过重建社交连接对抗孤立。',
    steps: [
      '1. List people you want to connect with',
      '2. Schedule one social interaction per day (even brief)',
      '3. Start small: a text, call, or brief chat counts',
      '4. Join a group activity that interests you',
      '5. Be present during interactions (put away phone)',
      '6. Accept invitations even when you don\'t feel like it'
    ],
    stepsCn: [
      '1. 列出你想联系的人',
      '2. 每天安排一次社交互动（即使很短）',
      '3. 从小处开始：发短信、打电话都算',
      '4. 加入你感兴趣的团体活动',
      '5. 互动时保持专注（放下手机）',
      '6. 即使不想去也接受邀请'
    ],
    duration: 'Ongoing',
    durationCn: '持续进行',
    effectiveness: 'Strong protective factor',
    effectivenessCn: '强大的保护因素',
    targetCategories: ['depression'],
    severityRange: { min: 'minimal', max: 'moderate' },
    priority: 5,
    tags: ['social', 'behavioral']
  },
  // STRESS PROTOCOLS (PSS-10)
  {
    id: 'stress-mindfulness',
    name: 'Mindfulness-Based Stress Reduction',
    nameCn: '正念减压',
    description: 'Use mindfulness meditation to reduce stress reactivity.',
    descriptionCn: '使用正念冥想减少压力反应。',
    steps: [
      '1. Set aside 10-20 minutes daily for practice',
      '2. Find a quiet, comfortable place to sit',
      '3. Focus attention on your breath',
      '4. When mind wanders, gently return to breath',
      '5. Notice thoughts without judgment',
      '6. Bring mindful awareness to daily activities'
    ],
    stepsCn: [
      '1. 每天留出10-20分钟练习',
      '2. 找一个安静舒适的地方坐下',
      '3. 将注意力集中在呼吸上',
      '4. 当思绪游走时，轻轻回到呼吸',
      '5. 不带评判地注意想法',
      '6. 将正念意识带入日常活动'
    ],
    duration: '8 weeks for full program',
    durationCn: '完整课程8周',
    effectiveness: 'Reduces stress 30-50%',
    effectivenessCn: '减少压力30-50%',
    targetCategories: ['stress', 'anxiety'],
    severityRange: { min: 'minimal', max: 'severe' },
    priority: 1,
    tags: ['mindfulness', 'evidence-based']
  },
  {
    id: 'stress-pmr',
    name: 'Progressive Muscle Relaxation',
    nameCn: '渐进性肌肉放松',
    description: 'Release physical tension from stress.',
    descriptionCn: '释放因压力积累的身体紧张。',
    steps: [
      '1. Find quiet place, sit or lie comfortably',
      '2. Start with feet - tense muscles for 5 seconds',
      '3. Release and notice relaxation for 15-20 seconds',
      '4. Move up: calves, thighs, abdomen, chest, arms, face',
      '5. Breathe slowly throughout',
      '6. End with 2-3 minutes full-body relaxation'
    ],
    stepsCn: [
      '1. 找安静的地方，舒适地坐着或躺着',
      '2. 从脚开始——紧绷肌肉5秒',
      '3. 放松并注意15-20秒的放松感',
      '4. 向上移动：小腿、大腿、腹部、胸部、手臂、脸部',
      '5. 全程缓慢呼吸',
      '6. 以2-3分钟全身放松结束'
    ],
    duration: '15-20 minutes per session',
    durationCn: '每次15-20分钟',
    effectiveness: 'Reduces physical stress 50-70%',
    effectivenessCn: '减少身体压力50-70%',
    targetCategories: ['stress', 'anxiety'],
    severityRange: { min: 'minimal', max: 'severe' },
    priority: 2,
    tags: ['somatic', 'relaxation']
  },
  {
    id: 'stress-time-mgmt',
    name: 'Stress-Reducing Time Management',
    nameCn: '减压时间管理',
    description: 'Organize time to reduce overwhelm.',
    descriptionCn: '组织时间以减少压倒感。',
    steps: [
      '1. List all current tasks and responsibilities',
      '2. Categorize by urgency and importance',
      '3. Eliminate or delegate low-priority tasks',
      '4. Break large tasks into smaller steps',
      '5. Schedule tasks with realistic time estimates',
      '6. Build in buffer time between tasks'
    ],
    stepsCn: [
      '1. 列出所有当前任务和责任',
      '2. 按紧急性和重要性分类',
      '3. 消除或委托低优先级任务',
      '4. 将大任务分解为更小的步骤',
      '5. 用现实的时间估计安排任务',
      '6. 在任务之间留出缓冲时间'
    ],
    duration: '2-4 weeks to establish',
    durationCn: '2-4周建立系统',
    effectiveness: 'Reduces perceived stress 30-40%',
    effectivenessCn: '减少感知压力30-40%',
    targetCategories: ['stress'],
    severityRange: { min: 'mild', max: 'severe' },
    priority: 3,
    tags: ['organizational', 'behavioral']
  },
  {
    id: 'stress-boundaries',
    name: 'Healthy Boundaries Protocol',
    nameCn: '健康边界方案',
    description: 'Learn to say no and protect your energy.',
    descriptionCn: '学会说不并保护你的能量。',
    steps: [
      '1. Identify areas where you feel overcommitted',
      '2. Recognize your limits and values',
      '3. Practice saying "no" or "not right now"',
      '4. Use "I" statements to express needs',
      '5. Start with low-stakes situations',
      '6. Accept that some discomfort is normal'
    ],
    stepsCn: [
      '1. 识别你感到过度承诺的领域',
      '2. 认识你的限制和价值观',
      '3. 练习说"不"或"现在不行"',
      '4. 使用"我"陈述来表达需求',
      '5. 从低风险情况开始',
      '6. 接受一些不适是正常的'
    ],
    duration: '4-8 weeks',
    durationCn: '4-8周',
    effectiveness: 'Reduces stress and burnout significantly',
    effectivenessCn: '显著减少压力和倦怠',
    targetCategories: ['stress'],
    severityRange: { min: 'moderate', max: 'severe' },
    priority: 4,
    tags: ['interpersonal', 'self-care']
  },
  {
    id: 'stress-sleep',
    name: 'Sleep Hygiene Protocol',
    nameCn: '睡眠卫生方案',
    description: 'Improve sleep quality to support stress recovery.',
    descriptionCn: '改善睡眠质量以支持压力恢复。',
    steps: [
      '1. Set consistent wake time (even weekends)',
      '2. Get bright light within 30 min of waking',
      '3. Avoid caffeine after 2pm',
      '4. Create relaxing bedtime routine (30-60 min)',
      '5. Keep bedroom cool, dark, quiet',
      '6. Avoid screens 1 hour before bed'
    ],
    stepsCn: [
      '1. 设定固定起床时间（包括周末）',
      '2. 起床后30分钟内接触明亮光线',
      '3. 下午2点后避免咖啡因',
      '4. 创建放松的睡前程序（30-60分钟）',
      '5. 保持卧室凉爽、黑暗、安静',
      '6. 睡前1小时避免屏幕'
    ],
    duration: '2-4 weeks',
    durationCn: '2-4周',
    effectiveness: 'Improves sleep quality 40-60%',
    effectivenessCn: '改善睡眠质量40-60%',
    targetCategories: ['stress', 'depression', 'anxiety'],
    severityRange: { min: 'minimal', max: 'severe' },
    priority: 5,
    tags: ['sleep', 'lifestyle']
  }
]

// ============================================================================
// DYNAMIC TREATMENT GENERATION FUNCTIONS
// ============================================================================

/**
 * Maps assessment type to treatment category
 */
function assessmentToCategory(assessmentType: AssessmentType): TreatmentCategory {
  switch (assessmentType) {
    case 'GAD-7': return 'anxiety'
    case 'PHQ-9': return 'depression'
    case 'PSS-10': return 'stress'
    default: return 'general'
  }
}

/**
 * Check if a severity level falls within a range
 */
function severityInRange(
  severity: SeverityLevel, 
  range: { min: SeverityLevel; max: SeverityLevel }
): boolean {
  const order = SEVERITY_ORDER
  const severityIdx = order.indexOf(severity)
  const minIdx = order.indexOf(range.min)
  const maxIdx = order.indexOf(range.max)
  return severityIdx >= minIdx && severityIdx <= maxIdx
}

/**
 * DYNAMIC TREATMENT PROTOCOL GENERATION
 * 
 * Selects and prioritizes treatment protocols based on:
 * 1. Assessment type (GAD-7, PHQ-9, PSS-10)
 * 2. Severity level calculated from score
 * 3. Protocol priority ranking
 * 4. Severity range matching
 */
export function generateDynamicTreatments(
  assessmentType: AssessmentType,
  score: number,
  maxProtocols: number = 4
): TreatmentProtocol[] {
  // 1. Calculate severity based on assessment type
  let severity: SeverityLevel
  switch (assessmentType) {
    case 'GAD-7':
      severity = getGAD7Severity(score)
      break
    case 'PHQ-9':
      severity = getPHQ9Severity(score)
      break
    case 'PSS-10':
      severity = getPSS10Severity(score)
      break
    default:
      severity = 'moderate'
  }

  // 2. Get primary category for this assessment
  const primaryCategory = assessmentToCategory(assessmentType)

  // 3. Filter protocols that match:
  //    - Target the primary category
  //    - Have severity range that includes current severity
  const matchingProtocols = TREATMENT_PROTOCOL_LIBRARY.filter(protocol => {
    const categoryMatch = protocol.targetCategories.includes(primaryCategory)
    const severityMatch = severityInRange(severity, protocol.severityRange)
    return categoryMatch && severityMatch
  })

  // 4. Sort by priority (lower number = higher priority)
  matchingProtocols.sort((a, b) => a.priority - b.priority)

  // 5. Return top N protocols
  return matchingProtocols.slice(0, maxProtocols)
}

/**
 * COMPREHENSIVE DYNAMIC TREATMENT GENERATION
 * 
 * Generates treatment plans based on multiple assessment results
 */
export function generateComprehensiveTreatments(
  gad7Score: number | null,
  phq9Score: number | null,
  pss10Score: number | null,
  maxProtocols: number = 6
): DynamicTreatmentResult {
  const allProtocols: TreatmentProtocol[] = []
  let primaryConcern: TreatmentCategory | null = null
  let maxSeverityNum = -1
  let overallSeverity: SeverityLevel = 'minimal'

  // Process each assessment
  const assessments: { type: AssessmentType; score: number | null; category: TreatmentCategory }[] = [
    { type: 'GAD-7', score: gad7Score, category: 'anxiety' },
    { type: 'PHQ-9', score: phq9Score, category: 'depression' },
    { type: 'PSS-10', score: pss10Score, category: 'stress' }
  ]

  for (const assessment of assessments) {
    if (assessment.score === null) continue

    let severity: SeverityLevel
    switch (assessment.type) {
      case 'GAD-7':
        severity = getGAD7Severity(assessment.score)
        break
      case 'PHQ-9':
        severity = getPHQ9Severity(assessment.score)
        break
      case 'PSS-10':
        severity = getPSS10Severity(assessment.score)
        break
      default:
        severity = 'minimal'
    }

    const severityNum = SEVERITY_ORDER.indexOf(severity)
    if (severityNum > maxSeverityNum) {
      maxSeverityNum = severityNum
      primaryConcern = assessment.category
      overallSeverity = severity
    }

    // Get protocols for this assessment
    const protocols = generateDynamicTreatments(assessment.type, assessment.score, 3)
    allProtocols.push(...protocols)
  }

  // Remove duplicates (same protocol might appear for multiple categories)
  const uniqueProtocols = allProtocols.filter((protocol, index, self) =>
    index === self.findIndex(p => p.id === protocol.id)
  )

  // Sort by priority and limit
  uniqueProtocols.sort((a, b) => a.priority - b.priority)
  const finalProtocols = uniqueProtocols.slice(0, maxProtocols)

  // Check if professional help is recommended
  const professionalHelpRecommended = 
    maxSeverityNum >= SEVERITY_ORDER.indexOf('moderate') ||
    finalProtocols.some(p => p.professionalGuidanceRecommended)

  // Generate summary
  const { summary, summaryCn } = generateTreatmentSummary(
    gad7Score, phq9Score, pss10Score, primaryConcern, overallSeverity
  )

  return {
    protocols: finalProtocols,
    summary,
    summaryCn,
    severityLevel: overallSeverity,
    primaryConcern,
    professionalHelpRecommended
  }
}

/**
 * Generate personalized treatment summary based on scores
 */
function generateTreatmentSummary(
  gad7Score: number | null,
  phq9Score: number | null,
  pss10Score: number | null,
  primaryConcern: TreatmentCategory | null,
  severity: SeverityLevel
): { summary: string; summaryCn: string } {
  const concernNames: Record<TreatmentCategory, { en: string; cn: string }> = {
    anxiety: { en: 'anxiety', cn: '焦虑' },
    depression: { en: 'depression', cn: '抑郁' },
    stress: { en: 'stress', cn: '压力' },
    general: { en: 'mental wellness', cn: '心理健康' }
  }

  const severityDescriptions: Record<SeverityLevel, { en: string; cn: string }> = {
    minimal: { en: 'minimal', cn: '轻微' },
    mild: { en: 'mild', cn: '轻度' },
    moderate: { en: 'moderate', cn: '中度' },
    severe: { en: 'severe', cn: '重度' },
    very_severe: { en: 'very severe', cn: '非常严重' }
  }

  const concern = primaryConcern ? concernNames[primaryConcern] : concernNames.general
  const severityDesc = severityDescriptions[severity]

  let summary: string
  let summaryCn: string

  if (severity === 'minimal') {
    summary = `Your assessment results indicate ${severityDesc.en} symptoms. The recommended protocols below can help you maintain your mental wellness and build resilience.`
    summaryCn = `您的评估结果显示${severityDesc.cn}症状。以下推荐的方案可以帮助您保持心理健康并建立韧性。`
  } else if (severity === 'mild') {
    summary = `Your results show ${severityDesc.en} ${concern.en} symptoms. The treatment protocols below are specifically selected to address your needs. Self-help strategies can be very effective at this level.`
    summaryCn = `您的结果显示${severityDesc.cn}${concern.cn}症状。以下治疗方案是专门针对您的需求选择的。在这个水平上，自助策略可以非常有效。`
  } else if (severity === 'moderate') {
    summary = `Your results indicate ${severityDesc.en} ${concern.en} symptoms. The protocols below combine evidence-based techniques that can significantly improve your wellbeing. Consider combining self-help with professional support for best results.`
    summaryCn = `您的结果显示${severityDesc.cn}${concern.cn}症状。以下方案结合了循证技术，可以显著改善您的健康状况。建议将自助与专业支持相结合以获得最佳效果。`
  } else {
    summary = `Your results suggest ${severityDesc.en} ${concern.en} symptoms that would benefit from professional support. The protocols below can complement professional treatment. Please consider reaching out to a mental health professional.`
    summaryCn = `您的结果显示${severityDesc.cn}${concern.cn}症状，建议寻求专业支持。以下方案可以补充专业治疗。请考虑联系心理健康专业人士。`
  }

  // Add specific scores if available
  const scores: string[] = []
  const scoresCn: string[] = []
  if (gad7Score !== null) {
    scores.push(`GAD-7: ${gad7Score}/21`)
    scoresCn.push(`GAD-7: ${gad7Score}/21`)
  }
  if (phq9Score !== null) {
    scores.push(`PHQ-9: ${phq9Score}/27`)
    scoresCn.push(`PHQ-9: ${phq9Score}/27`)
  }
  if (pss10Score !== null) {
    scores.push(`PSS-10: ${pss10Score}/40`)
    scoresCn.push(`PSS-10: ${pss10Score}/40`)
  }

  if (scores.length > 0) {
    summary += ` (Scores: ${scores.join(', ')})`
    summaryCn += `（分数：${scoresCn.join('、')}）`
  }

  return { summary, summaryCn }
}

/**
 * Generate treatment for a single assessment type
 */
export function generateSingleAssessmentTreatment(
  assessmentType: AssessmentType,
  score: number
): DynamicTreatmentResult {
  switch (assessmentType) {
    case 'GAD-7':
      return generateComprehensiveTreatments(score, null, null)
    case 'PHQ-9':
      return generateComprehensiveTreatments(null, score, null)
    case 'PSS-10':
      return generateComprehensiveTreatments(null, null, score)
    default:
      return generateComprehensiveTreatments(null, null, null)
  }
}
