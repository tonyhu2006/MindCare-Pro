/**
 * Worry Pathway Assessment
 * Based on "Rewire Your Anxious Brain" by Catherine M. Pittman, PhD & Elizabeth M. Karle, MLIS
 * 
 * This assessment helps identify whether anxiety originates primarily from:
 * 1. The Cortex Pathway (cognitive/thought-based worry)
 * 2. The Amygdala Pathway (emotional/physical-based fear response)
 * 
 * Understanding the source helps determine the most effective treatment approach.
 */

export interface WorryPathwayQuestion {
  id: string
  text: string
  textCn: string
  pathway: 'cortex' | 'amygdala'
  category: string
  categoryCn: string
}

export interface TreatmentProtocol {
  name: string
  description: string
  steps: string[]
  duration: string
  effectiveness: string
  // Dynamic selection criteria
  targetPathway: 'cortex' | 'amygdala' | 'both'
  severityRange: { min: number; max: number } // percentage range 0-100
  priority: number // lower = higher priority
  tags: string[] // for matching with specific symptoms/characteristics
}

export interface PathwayResult {
  pathway: 'cortex' | 'amygdala' | 'mixed'
  cortexScore: number
  amygdalaScore: number
  totalQuestions: number
  description: string
  descriptionCn: string
  characteristics: string[]
  characteristicsCn: string[]
  recommendedStrategies: string[]
  recommendedStrategiesCn: string[]
  treatmentProtocols?: TreatmentProtocol[]
}

// Cortex Pathway Questions - Thought-based worry
export const CORTEX_QUESTIONS: WorryPathwayQuestion[] = [
  {
    id: 'c1',
    text: 'I often find myself imagining worst-case scenarios about future events',
    textCn: '我经常发现自己在想象未来事件的最坏情况',
    pathway: 'cortex',
    category: 'Anticipatory Worry',
    categoryCn: '预期性担忧'
  },
  {
    id: 'c2',
    text: 'I spend a lot of time analyzing past conversations or events, wondering if I said or did something wrong',
    textCn: '我花很多时间分析过去的对话或事件，想知道自己是否说错或做错了什么',
    pathway: 'cortex',
    category: 'Rumination',
    categoryCn: '反刍思维'
  },
  {
    id: 'c3',
    text: 'My anxiety usually starts with a specific thought or worry that I can identify',
    textCn: '我的焦虑通常始于一个我能识别的具体想法或担忧',
    pathway: 'cortex',
    category: 'Cognitive Origin',
    categoryCn: '认知起源'
  },
  {
    id: 'c4',
    text: 'I often create mental "to-do" lists of things that could go wrong',
    textCn: '我经常在脑海中列出可能出错的事情清单',
    pathway: 'cortex',
    category: 'Anticipatory Worry',
    categoryCn: '预期性担忧'
  },
  {
    id: 'c5',
    text: 'I have difficulty stopping my mind from jumping from one worry to another',
    textCn: '我很难阻止自己的思维从一个担忧跳到另一个担忧',
    pathway: 'cortex',
    category: 'Racing Thoughts',
    categoryCn: '思绪奔涌'
  },
  {
    id: 'c6',
    text: 'I often ask myself "what if" questions about potential problems',
    textCn: '我经常问自己关于潜在问题的"如果...会怎样"的问题',
    pathway: 'cortex',
    category: 'What-If Thinking',
    categoryCn: '"如果"思维'
  },
  {
    id: 'c7',
    text: 'I tend to overthink decisions, even small ones',
    textCn: '我倾向于过度思考决定，即使是小决定',
    pathway: 'cortex',
    category: 'Overthinking',
    categoryCn: '过度思考'
  },
  {
    id: 'c8',
    text: 'I often imagine negative outcomes in vivid detail',
    textCn: '我经常生动地想象负面结果的细节',
    pathway: 'cortex',
    category: 'Catastrophizing',
    categoryCn: '灾难化思维'
  },
  {
    id: 'c9',
    text: 'I have recurring thoughts or doubts that are hard to dismiss',
    textCn: '我有反复出现的想法或疑虑，很难消除',
    pathway: 'cortex',
    category: 'Obsessive Thoughts',
    categoryCn: '强迫性思维'
  },
  {
    id: 'c10',
    text: 'I can usually explain in words exactly what I am worried about',
    textCn: '我通常能用语言准确解释我在担心什么',
    pathway: 'cortex',
    category: 'Cognitive Awareness',
    categoryCn: '认知觉察'
  }
]

// Amygdala Pathway Questions - Physical/emotional-based fear
export const AMYGDALA_QUESTIONS: WorryPathwayQuestion[] = [
  {
    id: 'a1',
    text: 'I sometimes feel anxious without knowing why - the physical symptoms come first',
    textCn: '我有时会感到焦虑却不知道为什么——身体症状先出现',
    pathway: 'amygdala',
    category: 'Unexplained Anxiety',
    categoryCn: '无法解释的焦虑'
  },
  {
    id: 'a2',
    text: 'My heart pounds or races suddenly in certain situations',
    textCn: '在某些情况下，我的心脏会突然剧烈跳动或加速',
    pathway: 'amygdala',
    category: 'Physical Response',
    categoryCn: '身体反应'
  },
  {
    id: 'a3',
    text: 'I avoid certain places, situations, or activities without fully understanding why',
    textCn: '我会避开某些地方、情况或活动，但不完全理解原因',
    pathway: 'amygdala',
    category: 'Avoidance',
    categoryCn: '回避行为'
  },
  {
    id: 'a4',
    text: 'I can go from calm to panicked very quickly, almost instantly',
    textCn: '我可以很快从平静变成恐慌，几乎是瞬间的',
    pathway: 'amygdala',
    category: 'Rapid Onset',
    categoryCn: '快速发作'
  },
  {
    id: 'a5',
    text: 'Certain smells, sounds, or sights trigger strong anxiety reactions in me',
    textCn: '某些气味、声音或景象会触发我强烈的焦虑反应',
    pathway: 'amygdala',
    category: 'Sensory Triggers',
    categoryCn: '感官触发'
  },
  {
    id: 'a6',
    text: 'I experience muscle tension, difficulty breathing, or other physical symptoms when anxious',
    textCn: '当我焦虑时，会出现肌肉紧张、呼吸困难或其他身体症状',
    pathway: 'amygdala',
    category: 'Physical Symptoms',
    categoryCn: '身体症状'
  },
  {
    id: 'a7',
    text: 'I sometimes feel paralyzed or frozen and cannot act the way I want to',
    textCn: '我有时感到瘫痪或僵住，无法按照自己想要的方式行动',
    pathway: 'amygdala',
    category: 'Freeze Response',
    categoryCn: '冻结反应'
  },
  {
    id: 'a8',
    text: 'I feel overwhelmed easily and cannot think clearly in stressful situations',
    textCn: '我很容易感到不知所措，在压力情况下无法清晰思考',
    pathway: 'amygdala',
    category: 'Overwhelm',
    categoryCn: '不堪重负'
  },
  {
    id: 'a9',
    text: 'I have had panic attacks that seemed to come out of nowhere',
    textCn: '我曾经历过似乎突然发生的恐慌发作',
    pathway: 'amygdala',
    category: 'Panic Attacks',
    categoryCn: '恐慌发作'
  },
  {
    id: 'a10',
    text: 'I find it hard to relax or let my guard down in certain environments',
    textCn: '我发现在某些环境中很难放松或放下警惕',
    pathway: 'amygdala',
    category: 'Hypervigilance',
    categoryCn: '过度警觉'
  }
]

export const ALL_WORRY_QUESTIONS = [...CORTEX_QUESTIONS, ...AMYGDALA_QUESTIONS]

// Pathway descriptions and recommendations
export const PATHWAY_INFO = {
  cortex: {
    name: 'Cortex Pathway',
    nameCn: '皮层通路',
    icon: 'Brain',
    color: 'purple',
    description: 'Your anxiety primarily originates from the cortex - the thinking part of your brain. This means your anxiety is driven by thoughts, worries, and cognitive processes like anticipation, rumination, and "what-if" thinking.',
    descriptionCn: '您的焦虑主要源于皮层——大脑的思考部分。这意味着您的焦虑是由思想、担忧和认知过程驱动的，如预期、反刍和"如果"思维。',
    characteristics: [
      'Anxiety starts with identifiable thoughts or worries',
      'You can usually explain what you are anxious about',
      'You tend to imagine worst-case scenarios',
      'You engage in rumination about past events',
      'You have racing thoughts that jump from worry to worry',
      'You overthink decisions and analyze situations excessively'
    ],
    characteristicsCn: [
      '焦虑始于可识别的想法或担忧',
      '您通常能解释自己在焦虑什么',
      '您倾向于想象最坏的情况',
      '您会反复思考过去的事件',
      '您有从一个担忧跳到另一个担忧的奔涌思绪',
      '您过度思考决定并过度分析情况'
    ],
    recommendedStrategies: [
      'Cognitive Behavioral Therapy (CBT) - Challenge and reframe negative thoughts',
      'Thought stopping techniques - Interrupt worry cycles',
      'Cognitive restructuring - Identify and correct thinking errors',
      'Mindfulness meditation - Observe thoughts without engaging',
      'Worry time scheduling - Limit worry to specific periods',
      'Problem-solving therapy - Convert worries into actionable plans',
      'Journaling - Externalize thoughts to reduce their power'
    ],
    recommendedStrategiesCn: [
      '认知行为疗法（CBT）- 挑战和重构负面思维',
      '思维阻断技术 - 打断担忧循环',
      '认知重构 - 识别和纠正思维错误',
      '正念冥想 - 观察思维而不参与',
      '担忧时间安排 - 将担忧限制在特定时段',
      '问题解决疗法 - 将担忧转化为可行动的计划',
      '写日记 - 将思维外化以减少其力量'
    ]
    // NOTE: Treatment protocols are now DYNAMICALLY GENERATED based on assessment scores
    // See generateDynamicTreatmentProtocols() function below
  },
  amygdala: {
    name: 'Amygdala Pathway',
    nameCn: '杏仁核通路',
    icon: 'Zap',
    color: 'orange',
    description: 'Your anxiety primarily originates from the amygdala - the emotional alarm system of your brain. This means your anxiety is triggered by emotional memories and physical sensations, often before you can think about it consciously.',
    descriptionCn: '您的焦虑主要源于杏仁核——大脑的情绪警报系统。这意味着您的焦虑是由情绪记忆和身体感觉触发的，通常在您有意识地思考之前就发生了。',
    characteristics: [
      'Physical symptoms appear before you know why you are anxious',
      'Anxiety can come on suddenly and intensely',
      'Certain sensory triggers (smells, sounds, sights) cause strong reactions',
      'You may avoid situations without fully understanding why',
      'You experience panic attacks that seem to come from nowhere',
      'You feel hypervigilant and cannot relax in certain environments'
    ],
    characteristicsCn: [
      '身体症状在您知道为什么焦虑之前就出现了',
      '焦虑可以突然而强烈地发作',
      '某些感官触发（气味、声音、景象）会引起强烈反应',
      '您可能会避开某些情况而不完全理解原因',
      '您经历似乎无缘无故发生的恐慌发作',
      '您感到过度警觉，在某些环境中无法放松'
    ],
    recommendedStrategies: [
      'Exposure therapy - Gradually face feared situations to retrain the amygdala',
      'Deep breathing exercises - Activate the parasympathetic nervous system',
      'Progressive muscle relaxation - Release physical tension',
      'Grounding techniques - Stay present and connected to the body',
      'EMDR therapy - Process traumatic emotional memories',
      'Regular aerobic exercise - Reduce amygdala reactivity',
      'Sleep hygiene - Allow the amygdala to process and calm down'
    ],
    recommendedStrategiesCn: [
      '暴露疗法 - 逐渐面对恐惧的情况以重新训练杏仁核',
      '深呼吸练习 - 激活副交感神经系统',
      '渐进性肌肉放松 - 释放身体紧张',
      '接地技术 - 保持当下并与身体连接',
      'EMDR疗法 - 处理创伤性情绪记忆',
      '规律有氧运动 - 降低杏仁核反应性',
      '睡眠卫生 - 让杏仁核处理和平静下来'
    ]
    // NOTE: Treatment protocols are now DYNAMICALLY GENERATED based on assessment scores
    // See generateDynamicTreatmentProtocols() function below
  },
  mixed: {
    name: 'Mixed Pathway',
    nameCn: '混合通路',
    icon: 'GitMerge',
    color: 'blue',
    description: 'Your anxiety involves both the cortex and amygdala pathways. This is common - many people experience anxiety that starts in one pathway and activates the other. The cortex can trigger the amygdala through worry, and the amygdala can trigger the cortex to search for explanations.',
    descriptionCn: '您的焦虑涉及皮层和杏仁核两条通路。这很常见——许多人经历的焦虑始于一条通路并激活另一条。皮层可以通过担忧触发杏仁核，杏仁核可以触发皮层寻找解释。',
    characteristics: [
      'You experience both thought-based worry and physical anxiety symptoms',
      'Sometimes anxiety starts with thoughts, sometimes with physical sensations',
      'Worry and physical symptoms feed into each other',
      'You may have both anticipatory anxiety and sudden panic',
      'Both cognitive and physical triggers affect you'
    ],
    characteristicsCn: [
      '您同时经历基于思维的担忧和身体焦虑症状',
      '有时焦虑始于思想，有时始于身体感觉',
      '担忧和身体症状相互影响',
      '您可能同时有预期性焦虑和突然的恐慌',
      '认知和身体触发因素都会影响您'
    ],
    recommendedStrategies: [
      'Combine CBT with relaxation techniques for comprehensive treatment',
      'Address both thought patterns and physical responses',
      'Use breathing exercises when physical symptoms arise',
      'Apply cognitive techniques when worry thoughts dominate',
      'Practice mindfulness to observe both thoughts and sensations',
      'Consider therapy that addresses both pathways (e.g., ACT, DBT)',
      'Build a toolkit with strategies for both types of anxiety'
    ],
    recommendedStrategiesCn: [
      '将CBT与放松技术结合进行综合治疗',
      '同时处理思维模式和身体反应',
      '当身体症状出现时使用呼吸练习',
      '当担忧思维占主导时应用认知技术',
      '练习正念以观察思想和感觉',
      '考虑同时处理两条通路的疗法（如ACT、DBT）',
      '建立一个包含两种焦虑策略的工具包'
    ]
    // NOTE: Treatment protocols are now DYNAMICALLY GENERATED based on assessment scores
    // See generateDynamicTreatmentProtocols() function below
  }
}

// Educational content about the two pathways
export const PATHWAY_EDUCATION = {
  introduction: {
    title: 'Understanding Your Anxiety Pathways',
    titleCn: '了解您的焦虑通路',
    content: `Anxiety is not just "in your head" - it's in your brain, and understanding HOW your brain creates anxiety is the first step to managing it effectively.

Research by Dr. Catherine Pittman and others has identified two main pathways in the brain that can trigger anxiety:

1. **The Cortex Pathway** - The "thinking" route
2. **The Amygdala Pathway** - The "feeling" route

These pathways work differently and require different strategies to manage. This assessment will help you understand which pathway is more active in your anxiety.`,
    contentCn: `焦虑不仅仅是"在你脑子里"——它在你的大脑中，理解你的大脑如何产生焦虑是有效管理它的第一步。

Catherine Pittman博士等人的研究已经确定了大脑中可以触发焦虑的两条主要通路：

1. **皮层通路** - "思考"路线
2. **杏仁核通路** - "感觉"路线

这些通路的工作方式不同，需要不同的策略来管理。这个评估将帮助您了解哪条通路在您的焦虑中更活跃。`
  },
  cortexExplanation: {
    title: 'The Cortex Pathway: When Thoughts Create Anxiety',
    titleCn: '皮层通路：当思想产生焦虑时',
    content: `The cortex is the outer layer of your brain - the part responsible for thinking, planning, and reasoning. The frontal lobes of the cortex are especially important for anxiety because they:

- **Anticipate** future events and outcomes
- **Interpret** situations and assign meaning
- **Remember** past experiences and apply them to new situations
- **Imagine** scenarios (including worst-case ones)

When the cortex pathway is activated, anxiety typically starts with a **thought**. You might:
- Worry about something that might happen
- Ruminate about something that already happened
- Create mental lists of things that could go wrong
- Ask yourself "what if" questions

This type of anxiety is often called **worry** and is characterized by racing thoughts, overthinking, and difficulty stopping the mental chatter.`,
    contentCn: `皮层是大脑的外层——负责思考、计划和推理的部分。皮层的额叶对焦虑特别重要，因为它们：

- **预期**未来的事件和结果
- **解释**情况并赋予意义
- **记住**过去的经历并将其应用于新情况
- **想象**场景（包括最坏的情况）

当皮层通路被激活时，焦虑通常始于一个**想法**。您可能会：
- 担心可能发生的事情
- 反复思考已经发生的事情
- 在脑海中列出可能出错的事情清单
- 问自己"如果...会怎样"的问题

这种类型的焦虑通常被称为**担忧**，其特点是思绪奔涌、过度思考和难以停止心理喋喋不休。`
  },
  amygdalaExplanation: {
    title: 'The Amygdala Pathway: When Your Body Sounds the Alarm',
    titleCn: '杏仁核通路：当您的身体发出警报时',
    content: `The amygdala is a small, almond-shaped structure deep in your brain. It acts as your brain's **alarm system**, constantly scanning for potential threats. The amygdala:

- Operates **unconsciously** - you don't control it
- Responds **instantly** - faster than conscious thought
- Creates **emotional memories** - not images, but feelings
- Triggers the **fight-flight-freeze** response

When the amygdala pathway is activated, anxiety typically starts with a **physical sensation**. You might:
- Feel your heart pounding before you know why
- Experience sudden panic that seems to come from nowhere
- React strongly to certain smells, sounds, or sights
- Feel frozen or paralyzed in certain situations

This type of anxiety is often called **fear** and is characterized by intense physical symptoms, rapid onset, and sometimes difficulty explaining why you feel anxious.`,
    contentCn: `杏仁核是大脑深处一个小的杏仁状结构。它充当大脑的**警报系统**，不断扫描潜在威胁。杏仁核：

- **无意识**运作——您无法控制它
- **即时**反应——比有意识的思维更快
- 创建**情绪记忆**——不是图像，而是感觉
- 触发**战斗-逃跑-冻结**反应

当杏仁核通路被激活时，焦虑通常始于**身体感觉**。您可能会：
- 在知道原因之前就感到心跳加速
- 经历似乎无缘无故发生的突然恐慌
- 对某些气味、声音或景象反应强烈
- 在某些情况下感到冻结或瘫痪

这种类型的焦虑通常被称为**恐惧**，其特点是强烈的身体症状、快速发作，有时难以解释为什么感到焦虑。`
  },
  whyItMatters: {
    title: 'Why Knowing Your Pathway Matters',
    titleCn: '为什么了解您的通路很重要',
    content: `Different pathways require different treatment approaches:

**For Cortex-Based Anxiety:**
- Cognitive techniques work well (CBT, thought challenging)
- Logic and reasoning can help
- Talking through worries can be effective
- Changing thought patterns is the key

**For Amygdala-Based Anxiety:**
- Physical techniques work better (breathing, relaxation)
- Logic alone won't stop the response
- Exposure and desensitization are essential
- Calming the body is the key

**Important:** Many people have anxiety from BOTH pathways. The pathways can also activate each other:
- Cortex worry → triggers amygdala → physical symptoms
- Amygdala alarm → triggers cortex → searching for explanations

Understanding your primary pathway helps you choose the most effective strategies first, while also addressing the secondary pathway.`,
    contentCn: `不同的通路需要不同的治疗方法：

**对于基于皮层的焦虑：**
- 认知技术效果好（CBT、思维挑战）
- 逻辑和推理可以帮助
- 谈论担忧可能有效
- 改变思维模式是关键

**对于基于杏仁核的焦虑：**
- 身体技术效果更好（呼吸、放松）
- 单靠逻辑无法停止反应
- 暴露和脱敏是必不可少的
- 平静身体是关键

**重要提示：**许多人的焦虑来自两条通路。这些通路也可以相互激活：
- 皮层担忧 → 触发杏仁核 → 身体症状
- 杏仁核警报 → 触发皮层 → 寻找解释

了解您的主要通路可以帮助您首先选择最有效的策略，同时也处理次要通路。`
  }
}

// Helper function to calculate pathway result
export function calculatePathwayResult(
  answers: Record<string, number> // questionId -> score (0-3: Never, Sometimes, Often, Always)
): PathwayResult {
  let cortexScore = 0
  let amygdalaScore = 0
  
  CORTEX_QUESTIONS.forEach(q => {
    cortexScore += answers[q.id] || 0
  })
  
  AMYGDALA_QUESTIONS.forEach(q => {
    amygdalaScore += answers[q.id] || 0
  })
  
  const maxScore = CORTEX_QUESTIONS.length * 3 // Max score per pathway
  const cortexPercentage = (cortexScore / maxScore) * 100
  const amygdalaPercentage = (amygdalaScore / maxScore) * 100
  
  // Determine primary pathway
  let pathway: 'cortex' | 'amygdala' | 'mixed'
  const difference = Math.abs(cortexPercentage - amygdalaPercentage)
  
  if (difference < 15) {
    pathway = 'mixed'
  } else if (cortexPercentage > amygdalaPercentage) {
    pathway = 'cortex'
  } else {
    pathway = 'amygdala'
  }
  
  const info = PATHWAY_INFO[pathway]
  
  return {
    pathway,
    cortexScore,
    amygdalaScore,
    totalQuestions: ALL_WORRY_QUESTIONS.length,
    description: info.description,
    descriptionCn: info.descriptionCn,
    characteristics: info.characteristics,
    characteristicsCn: info.characteristicsCn,
    recommendedStrategies: info.recommendedStrategies,
    recommendedStrategiesCn: info.recommendedStrategiesCn
  }
}

// Get questions in randomized order for assessment
export function getShuffledQuestions(): WorryPathwayQuestion[] {
  const questions = [...ALL_WORRY_QUESTIONS]
  for (let i = questions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[questions[i], questions[j]] = [questions[j], questions[i]]
  }
  return questions
}

// ============================================================================
// DYNAMIC TREATMENT PROTOCOL SYSTEM
// Treatment protocols are selected and prioritized based on assessment results
// ============================================================================

// Master library of all available treatment protocols
export const TREATMENT_PROTOCOL_LIBRARY: TreatmentProtocol[] = [
  // === CORTEX-FOCUSED PROTOCOLS ===
  {
    name: 'Cognitive Restructuring Protocol',
    description: 'A structured approach to identify, challenge, and replace negative thought patterns that fuel cortex-based anxiety.',
    steps: [
      '1. Identify the anxious thought (e.g., "I will fail the presentation")',
      '2. Examine the evidence for and against this thought',
      '3. Identify cognitive distortions (catastrophizing, mind-reading, etc.)',
      '4. Generate a balanced, realistic alternative thought',
      '5. Rate your anxiety before and after (0-10 scale)',
      '6. Practice daily with a thought record worksheet'
    ],
    duration: '6-12 weeks of daily practice',
    effectiveness: 'Research shows 60-80% reduction in worry symptoms',
    targetPathway: 'cortex',
    severityRange: { min: 0, max: 100 },
    priority: 1,
    tags: ['rumination', 'catastrophizing', 'negative-thoughts', 'worry']
  },
  {
    name: 'Worry Time Scheduling',
    description: 'Contain worry to specific time periods to prevent it from dominating your day.',
    steps: [
      '1. Schedule 15-30 minutes of "worry time" daily (not before bed)',
      '2. When worries arise outside this time, write them down briefly',
      '3. Tell yourself "I will think about this during worry time"',
      '4. During worry time, review your list and worry intentionally',
      '5. When time is up, engage in a pleasant activity',
      '6. Gradually reduce worry time as symptoms improve'
    ],
    duration: '4-8 weeks',
    effectiveness: 'Reduces worry frequency by 50-70%',
    targetPathway: 'cortex',
    severityRange: { min: 0, max: 100 },
    priority: 2,
    tags: ['worry', 'anticipatory', 'racing-thoughts']
  },
  {
    name: 'Mindfulness-Based Cognitive Therapy (MBCT)',
    description: 'Combine mindfulness meditation with cognitive therapy to break the cycle of rumination.',
    steps: [
      '1. Practice 10-20 minutes of mindfulness meditation daily',
      '2. Learn to observe thoughts as mental events, not facts',
      '3. Notice when you are caught in rumination',
      '4. Gently redirect attention to the present moment',
      '5. Use the "3-minute breathing space" during anxious moments',
      '6. Cultivate a non-judgmental attitude toward your thoughts'
    ],
    duration: '8-week structured program',
    effectiveness: 'Reduces relapse of anxiety/depression by 50%',
    targetPathway: 'cortex',
    severityRange: { min: 20, max: 100 },
    priority: 2,
    tags: ['rumination', 'mindfulness', 'meditation', 'recurring-anxiety']
  },
  {
    name: 'Problem-Solving Therapy',
    description: 'Transform unproductive worry into concrete action plans.',
    steps: [
      '1. Define the problem clearly and specifically',
      '2. Brainstorm all possible solutions (no judgment)',
      '3. Evaluate pros and cons of each solution',
      '4. Choose the best solution and create an action plan',
      '5. Implement the plan with specific steps and timeline',
      '6. Review results and adjust as needed'
    ],
    duration: '4-6 weeks',
    effectiveness: 'Effective for 70% of worry-related problems',
    targetPathway: 'cortex',
    severityRange: { min: 0, max: 100 },
    priority: 3,
    tags: ['problem-solving', 'actionable-worry', 'planning']
  },
  {
    name: 'Thought Defusion Techniques',
    description: 'Create psychological distance from anxious thoughts to reduce their impact.',
    steps: [
      '1. Notice the thought and say "I am having the thought that..."',
      '2. Visualize thoughts as leaves floating down a stream',
      '3. Sing the anxious thought to a silly tune',
      '4. Say the thought in a cartoon character voice',
      '5. Thank your mind for the thought and let it pass',
      '6. Practice daily to build automatic defusion skills'
    ],
    duration: '2-4 weeks',
    effectiveness: 'Reduces thought believability by 40-60%',
    targetPathway: 'cortex',
    severityRange: { min: 0, max: 100 },
    priority: 4,
    tags: ['thought-fusion', 'believability', 'mild-worry']
  },

  // === AMYGDALA-FOCUSED PROTOCOLS ===
  {
    name: 'Graduated Exposure Therapy',
    description: 'Systematically face feared situations to retrain your amygdala and reduce fear responses.',
    steps: [
      '1. Create a fear hierarchy (list fears from 0-100 intensity)',
      '2. Start with the lowest-rated fear (around 20-30)',
      '3. Expose yourself to the situation until anxiety decreases by 50%',
      '4. Repeat exposure until it no longer causes significant anxiety',
      '5. Move to the next item on your hierarchy',
      '6. Practice regularly - the amygdala learns through repetition'
    ],
    duration: '8-16 weeks',
    effectiveness: '80-90% success rate for specific phobias and panic',
    targetPathway: 'amygdala',
    severityRange: { min: 20, max: 100 },
    priority: 1,
    tags: ['phobia', 'avoidance', 'fear-response', 'panic']
  },
  {
    name: 'Diaphragmatic Breathing Protocol',
    description: 'Activate your parasympathetic nervous system to calm the amygdala\'s alarm response.',
    steps: [
      '1. Place one hand on chest, one on belly',
      '2. Breathe in slowly through nose for 4 counts (belly rises)',
      '3. Hold for 2 counts',
      '4. Exhale slowly through mouth for 6 counts (belly falls)',
      '5. Repeat 5-10 times or until calm',
      '6. Practice 3x daily to build automatic calming response'
    ],
    duration: '2-4 weeks to establish habit',
    effectiveness: 'Reduces panic symptoms by 40-60% within minutes',
    targetPathway: 'amygdala',
    severityRange: { min: 10, max: 100 },
    priority: 1,
    tags: ['panic', 'physical-symptoms', 'breathing', 'immediate-relief']
  },
  {
    name: 'Progressive Muscle Relaxation (PMR)',
    description: 'Release physical tension that maintains amygdala activation.',
    steps: [
      '1. Find a quiet, comfortable place to sit or lie down',
      '2. Tense each muscle group for 5 seconds (start with feet)',
      '3. Release and notice the relaxation for 15-20 seconds',
      '4. Move progressively up: calves, thighs, abdomen, chest, arms, face',
      '5. End with full-body relaxation for 2-3 minutes',
      '6. Practice daily, especially before sleep'
    ],
    duration: '15-20 minutes per session, 4-8 weeks',
    effectiveness: 'Reduces physical anxiety symptoms by 50-70%',
    targetPathway: 'amygdala',
    severityRange: { min: 0, max: 100 },
    priority: 2,
    tags: ['muscle-tension', 'physical-symptoms', 'sleep', 'relaxation']
  },
  {
    name: '5-4-3-2-1 Grounding Technique',
    description: 'Interrupt amygdala hijack by engaging your senses and prefrontal cortex.',
    steps: [
      '1. Name 5 things you can SEE around you',
      '2. Name 4 things you can TOUCH/FEEL',
      '3. Name 3 things you can HEAR',
      '4. Name 2 things you can SMELL',
      '5. Name 1 thing you can TASTE',
      '6. Take a deep breath and notice how you feel'
    ],
    duration: '2-5 minutes per use',
    effectiveness: 'Reduces acute anxiety/panic by 60-80% within minutes',
    targetPathway: 'amygdala',
    severityRange: { min: 20, max: 100 },
    priority: 1,
    tags: ['panic-attack', 'dissociation', 'acute-anxiety', 'grounding']
  },
  {
    name: 'Aerobic Exercise Protocol',
    description: 'Regular cardio exercise reduces amygdala reactivity and builds stress resilience.',
    steps: [
      '1. Choose an enjoyable aerobic activity (walking, running, swimming, cycling)',
      '2. Start with 20-30 minutes, 3x per week',
      '3. Maintain moderate intensity (can talk but slightly breathless)',
      '4. Gradually increase to 30-45 minutes, 4-5x per week',
      '5. Exercise at the same time daily to build habit',
      '6. Notice mood improvements within 2-4 weeks'
    ],
    duration: 'Ongoing lifestyle change',
    effectiveness: 'As effective as medication for mild-moderate anxiety',
    targetPathway: 'amygdala',
    severityRange: { min: 10, max: 70 },
    priority: 2,
    tags: ['lifestyle', 'long-term', 'prevention', 'physical-health']
  },
  {
    name: 'Interoceptive Exposure',
    description: 'Reduce fear of physical sensations by deliberately inducing them in safe settings.',
    steps: [
      '1. Identify physical sensations you fear (racing heart, dizziness, etc.)',
      '2. Deliberately induce mild versions (spin in chair, breathe through straw)',
      '3. Stay with the sensation until anxiety decreases',
      '4. Repeat until the sensation no longer triggers fear',
      '5. Practice in various settings to generalize learning',
      '6. Combine with breathing techniques for faster results'
    ],
    duration: '4-8 weeks',
    effectiveness: '70-85% reduction in panic attack frequency',
    targetPathway: 'amygdala',
    severityRange: { min: 30, max: 100 },
    priority: 2,
    tags: ['panic-disorder', 'physical-sensations', 'fear-of-fear']
  },

  // === MIXED/BOTH PATHWAYS PROTOCOLS ===
  {
    name: 'Acceptance and Commitment Therapy (ACT)',
    description: 'Learn to accept anxious thoughts and feelings while committing to value-based actions.',
    steps: [
      '1. Practice cognitive defusion - see thoughts as just thoughts, not facts',
      '2. Accept uncomfortable feelings without trying to eliminate them',
      '3. Stay present through mindfulness exercises',
      '4. Identify your core values (what matters most to you)',
      '5. Take committed action aligned with your values despite anxiety',
      '6. Develop psychological flexibility - adapt to situations'
    ],
    duration: '8-12 weeks',
    effectiveness: 'Effective for 60-70% of anxiety disorders',
    targetPathway: 'both',
    severityRange: { min: 0, max: 100 },
    priority: 1,
    tags: ['avoidance', 'values', 'acceptance', 'flexibility']
  },
  {
    name: 'Dialectical Behavior Therapy (DBT) Skills',
    description: 'Build skills for emotional regulation and distress tolerance.',
    steps: [
      '1. Mindfulness: Practice observing and describing without judgment',
      '2. Distress Tolerance: Use TIPP (Temperature, Intense exercise, Paced breathing, Paired muscle relaxation)',
      '3. Emotion Regulation: Identify and label emotions accurately',
      '4. Interpersonal Effectiveness: Communicate needs assertively',
      '5. Practice "Wise Mind" - balance emotion and reason',
      '6. Use diary cards to track skills practice and progress'
    ],
    duration: '6-12 months for full program',
    effectiveness: 'Highly effective for emotional dysregulation',
    targetPathway: 'both',
    severityRange: { min: 30, max: 100 },
    priority: 2,
    tags: ['emotional-dysregulation', 'intense-emotions', 'interpersonal']
  },
  {
    name: 'STOP Technique for Acute Anxiety',
    description: 'A quick intervention when anxiety hits from either pathway.',
    steps: [
      '1. S - STOP what you are doing, pause',
      '2. T - TAKE a breath (slow, deep, diaphragmatic)',
      '3. O - OBSERVE your experience (thoughts, feelings, sensations)',
      '4. P - PROCEED mindfully with awareness',
      '5. Choose appropriate technique: cognitive for thoughts, somatic for body',
      '6. Practice until it becomes automatic'
    ],
    duration: '1-2 minutes per use',
    effectiveness: 'Interrupts anxiety spiral in 70% of cases',
    targetPathway: 'both',
    severityRange: { min: 0, max: 100 },
    priority: 1,
    tags: ['acute-anxiety', 'quick-relief', 'in-the-moment']
  },
  {
    name: 'Integrated Daily Anxiety Management',
    description: 'A comprehensive daily routine combining cognitive and somatic techniques.',
    steps: [
      '1. Morning: 10-min mindfulness meditation to set baseline calm',
      '2. When worry thoughts arise: Use cognitive restructuring',
      '3. When physical symptoms arise: Use breathing/grounding',
      '4. Daily: 30 minutes of aerobic exercise',
      '5. Evening: Progressive muscle relaxation before bed',
      '6. Weekly: Review and adjust which techniques work best'
    ],
    duration: 'Ongoing self-management',
    effectiveness: 'Comprehensive approach yields 70-80% improvement',
    targetPathway: 'both',
    severityRange: { min: 0, max: 100 },
    priority: 3,
    tags: ['daily-routine', 'comprehensive', 'self-management']
  },
  {
    name: 'Sleep Hygiene for Anxiety',
    description: 'Improve sleep quality to reduce both cognitive and physical anxiety symptoms.',
    steps: [
      '1. Maintain consistent sleep/wake times (even weekends)',
      '2. Create a relaxing bedtime routine (no screens 1 hour before)',
      '3. Keep bedroom cool, dark, and quiet',
      '4. Avoid caffeine after 2pm and alcohol before bed',
      '5. If you cannot sleep after 20 min, get up and do something calming',
      '6. Use relaxation techniques if anxious thoughts arise'
    ],
    duration: '2-4 weeks to establish routine',
    effectiveness: 'Improves anxiety symptoms by 30-50%',
    targetPathway: 'both',
    severityRange: { min: 0, max: 100 },
    priority: 4,
    tags: ['sleep', 'insomnia', 'lifestyle', 'foundation']
  }
]

/**
 * Dynamically generate treatment protocols based on assessment results
 * This function selects and prioritizes protocols based on:
 * 1. The dominant pathway (cortex, amygdala, or mixed)
 * 2. The severity of symptoms (based on percentage scores)
 * 3. The balance between pathways
 */
export function generateDynamicTreatmentProtocols(
  pathway: 'cortex' | 'amygdala' | 'mixed',
  cortexScore: number,
  amygdalaScore: number,
  maxScore: number = 30
): TreatmentProtocol[] {
  const cortexPercentage = Math.round((cortexScore / maxScore) * 100)
  const amygdalaPercentage = Math.round((amygdalaScore / maxScore) * 100)
  const overallSeverity = Math.max(cortexPercentage, amygdalaPercentage)
  
  // Filter protocols based on pathway and severity
  let eligibleProtocols = TREATMENT_PROTOCOL_LIBRARY.filter(protocol => {
    // Check pathway match
    const pathwayMatch = 
      protocol.targetPathway === 'both' ||
      protocol.targetPathway === pathway ||
      (pathway === 'mixed' && (protocol.targetPathway === 'cortex' || protocol.targetPathway === 'amygdala'))
    
    if (!pathwayMatch) return false
    
    // Check severity range
    const relevantSeverity = 
      protocol.targetPathway === 'cortex' ? cortexPercentage :
      protocol.targetPathway === 'amygdala' ? amygdalaPercentage :
      overallSeverity
    
    return relevantSeverity >= protocol.severityRange.min && 
           relevantSeverity <= protocol.severityRange.max
  })
  
  // For mixed pathway, ensure we have protocols from both pathways
  if (pathway === 'mixed') {
    const hasCortex = eligibleProtocols.some(p => p.targetPathway === 'cortex')
    const hasAmygdala = eligibleProtocols.some(p => p.targetPathway === 'amygdala')
    
    // Add at least one protocol from each pathway if missing
    if (!hasCortex) {
      const cortexProtocol = TREATMENT_PROTOCOL_LIBRARY.find(p => 
        p.targetPathway === 'cortex' && p.priority <= 2
      )
      if (cortexProtocol) eligibleProtocols.push(cortexProtocol)
    }
    if (!hasAmygdala) {
      const amygdalaProtocol = TREATMENT_PROTOCOL_LIBRARY.find(p => 
        p.targetPathway === 'amygdala' && p.priority <= 2
      )
      if (amygdalaProtocol) eligibleProtocols.push(amygdalaProtocol)
    }
  }
  
  // Sort by priority and relevance
  eligibleProtocols.sort((a, b) => {
    // First by priority
    if (a.priority !== b.priority) return a.priority - b.priority
    
    // Then by pathway specificity (specific pathways before 'both')
    if (a.targetPathway !== 'both' && b.targetPathway === 'both') return -1
    if (a.targetPathway === 'both' && b.targetPathway !== 'both') return 1
    
    return 0
  })
  
  // Limit to top 4-5 most relevant protocols
  const maxProtocols = pathway === 'mixed' ? 5 : 4
  return eligibleProtocols.slice(0, maxProtocols)
}

/**
 * Generate a personalized treatment summary based on assessment results
 */
export function generateTreatmentSummary(
  pathway: 'cortex' | 'amygdala' | 'mixed',
  cortexScore: number,
  amygdalaScore: number,
  maxScore: number = 30
): string {
  const cortexPercentage = Math.round((cortexScore / maxScore) * 100)
  const amygdalaPercentage = Math.round((amygdalaScore / maxScore) * 100)
  
  if (pathway === 'cortex') {
    if (cortexPercentage >= 70) {
      return 'Your results indicate significant thought-based anxiety. The recommended protocols focus on cognitive techniques to challenge and restructure anxious thoughts. Starting with Cognitive Restructuring and MBCT will provide the most benefit.'
    } else if (cortexPercentage >= 40) {
      return 'Your results show moderate cortex-pathway activation. A combination of worry management techniques and mindfulness practices will help you gain control over anxious thoughts.'
    } else {
      return 'Your cortex-pathway anxiety is relatively mild. Focus on preventive techniques like Worry Time Scheduling and Problem-Solving Therapy to maintain healthy thought patterns.'
    }
  } else if (pathway === 'amygdala') {
    if (amygdalaPercentage >= 70) {
      return 'Your results indicate significant physical/emotional anxiety responses. The recommended protocols focus on calming your nervous system and gradually reducing fear responses through exposure and relaxation techniques.'
    } else if (amygdalaPercentage >= 40) {
      return 'Your results show moderate amygdala-pathway activation. Regular practice of breathing exercises and grounding techniques will help you manage physical anxiety symptoms effectively.'
    } else {
      return 'Your amygdala-pathway anxiety is relatively mild. Focus on building resilience through exercise and relaxation practices to prevent escalation.'
    }
  } else {
    // Mixed pathway
    const dominant = cortexPercentage > amygdalaPercentage ? 'thoughts' : 'physical sensations'
    return `Your anxiety involves both pathways, with ${dominant} being slightly more prominent. The recommended protocols address both cognitive and physical aspects of anxiety. Use cognitive techniques when worry thoughts arise, and somatic techniques when physical symptoms appear.`
  }
}
