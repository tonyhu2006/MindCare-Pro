// ============================================
// CBT 三要素触发环模型
// ============================================

export interface CBTTriangle {
  thoughts: string[]
  feelings: string[]
  behaviors: string[]
}

export interface CBTScenario {
  id: string
  trigger: string
  triggerCn: string
  unhealthyPattern: CBTTriangle
  unhealthyPatternCn: CBTTriangle
  healthyPattern: CBTTriangle
  healthyPatternCn: CBTTriangle
  relatedBiases: string[]
  condition: 'anxiety' | 'depression' | 'stress'
}

export const CBT_SCENARIOS: CBTScenario[] = [
  {
    id: 'social-rejection',
    trigger: 'Being left out of a social gathering',
    triggerCn: '被排除在社交聚会之外',
    unhealthyPattern: {
      thoughts: ['Nobody likes me', 'I\'m always excluded', 'Something is wrong with me'],
      feelings: ['Sadness', 'Loneliness', 'Worthlessness', 'Anxiety'],
      behaviors: ['Withdraw from others', 'Stop reaching out', 'Avoid social situations']
    },
    unhealthyPatternCn: {
      thoughts: ['没有人喜欢我', '我总是被排除在外', '我一定有什么问题'],
      feelings: ['悲伤', '孤独', '无价值感', '焦虑'],
      behaviors: ['远离他人', '停止主动联系', '回避社交场合']
    },
    healthyPattern: {
      thoughts: ['Maybe they forgot or it was small', 'One event doesn\'t define relationships', 'I can reach out'],
      feelings: ['Mild disappointment', 'Curiosity', 'Acceptance'],
      behaviors: ['Reach out to friends', 'Make own plans', 'Communicate openly']
    },
    healthyPatternCn: {
      thoughts: ['也许他们忘了或只是小聚会', '一次事件不能定义我的人际关系', '我可以主动联系'],
      feelings: ['轻微失望', '好奇', '接受'],
      behaviors: ['主动联系朋友', '自己制定计划', '开放地沟通']
    },
    relatedBiases: ['mind-reading', 'personalization', 'all-or-nothing'],
    condition: 'depression'
  },
  {
    id: 'work-mistake',
    trigger: 'Making a mistake at work',
    triggerCn: '在工作中犯错',
    unhealthyPattern: {
      thoughts: ['I\'m going to get fired', 'I\'m incompetent', 'Everyone thinks I\'m stupid'],
      feelings: ['Panic', 'Shame', 'Fear', 'Dread'],
      behaviors: ['Hide the mistake', 'Avoid colleagues', 'Overwork to compensate']
    },
    unhealthyPatternCn: {
      thoughts: ['我要被解雇了', '我是无能的', '每个人都会觉得我很蠢'],
      feelings: ['恐慌', '羞耻', '恐惧', '担忧'],
      behaviors: ['隐藏错误', '回避同事', '过度工作来补偿']
    },
    healthyPattern: {
      thoughts: ['Everyone makes mistakes', 'This is a learning opportunity', 'I can fix this'],
      feelings: ['Concern', 'Motivation', 'Acceptance'],
      behaviors: ['Acknowledge mistake', 'Seek help if needed', 'Learn and improve']
    },
    healthyPatternCn: {
      thoughts: ['每个人都会犯错', '这是一个学习机会', '我可以修复这个'],
      feelings: ['关注', '动力', '接受'],
      behaviors: ['承认错误', '必要时寻求帮助', '学习和改进']
    },
    relatedBiases: ['catastrophizing', 'fortune-telling', 'labeling'],
    condition: 'anxiety'
  },
  {
    id: 'health-worry',
    trigger: 'Experiencing a physical symptom',
    triggerCn: '出现身体症状',
    unhealthyPattern: {
      thoughts: ['This must be serious', 'What if it\'s cancer?', 'I need to check constantly'],
      feelings: ['Intense anxiety', 'Panic', 'Dread'],
      behaviors: ['Constant body checking', 'Excessive Googling', 'Seeking reassurance']
    },
    unhealthyPatternCn: {
      thoughts: ['这一定是严重的问题', '如果是癌症怎么办？', '我需要不断检查'],
      feelings: ['强烈焦虑', '恐慌', '担忧'],
      behaviors: ['不断检查身体', '过度搜索网络', '反复寻求安慰']
    },
    healthyPattern: {
      thoughts: ['Most symptoms are benign', 'I can monitor and see doctor if needed', 'Worry doesn\'t prevent illness'],
      feelings: ['Mild concern', 'Calm', 'Acceptance'],
      behaviors: ['Note symptom', 'Schedule check-up if needed', 'Continue normal activities']
    },
    healthyPatternCn: {
      thoughts: ['大多数症状是良性的', '我可以观察，必要时去看医生', '担心不能预防疾病'],
      feelings: ['轻微关注', '平静', '接受'],
      behaviors: ['记录症状', '必要时预约检查', '继续正常活动']
    },
    relatedBiases: ['catastrophizing', 'emotional-reasoning', 'fortune-telling'],
    condition: 'anxiety'
  },
  {
    id: 'overwhelming-tasks',
    trigger: 'Facing a large workload or deadline',
    triggerCn: '面对大量工作或截止日期',
    unhealthyPattern: {
      thoughts: ['I can\'t handle this', 'I\'ll never finish', 'I\'m going to fail'],
      feelings: ['Overwhelm', 'Helplessness', 'Exhaustion'],
      behaviors: ['Procrastinate', 'Avoid starting', 'Work inefficiently']
    },
    unhealthyPatternCn: {
      thoughts: ['我处理不了这个', '我永远不可能按时完成', '我要失败了'],
      feelings: ['不堪重负', '无助', '疲惫'],
      behaviors: ['拖延', '回避开始', '因压力而低效工作']
    },
    healthyPattern: {
      thoughts: ['I can break this into steps', 'I\'ve handled difficult tasks before', 'I\'ll do my best'],
      feelings: ['Focused', 'Determined', 'Manageable stress'],
      behaviors: ['Create a plan', 'Start with one small task', 'Take breaks']
    },
    healthyPatternCn: {
      thoughts: ['我可以把这个分成小步骤', '我以前处理过困难的任务', '我会尽力而为'],
      feelings: ['专注', '坚定', '可控的压力'],
      behaviors: ['制定计划', '从一个小任务开始', '需要时休息']
    },
    relatedBiases: ['catastrophizing', 'all-or-nothing', 'fortune-telling'],
    condition: 'stress'
  },
  {
    id: 'relationship-conflict',
    trigger: 'Having an argument with a loved one',
    triggerCn: '与亲人发生争吵',
    unhealthyPattern: {
      thoughts: ['They don\'t love me', 'This relationship is over', 'It\'s all my fault'],
      feelings: ['Despair', 'Guilt', 'Anger', 'Fear'],
      behaviors: ['Silent treatment', 'Ruminate', 'Avoid resolution']
    },
    unhealthyPatternCn: {
      thoughts: ['他们不爱我了', '这段关系完了', '都是我的错'],
      feelings: ['绝望', '内疚', '愤怒', '恐惧'],
      behaviors: ['冷战', '反复回想', '回避解决问题']
    },
    healthyPattern: {
      thoughts: ['Conflicts are normal', 'We can work through this', 'Both perspectives matter'],
      feelings: ['Concern', 'Hope', 'Openness'],
      behaviors: ['Take time to calm down', 'Communicate feelings', 'Seek understanding']
    },
    healthyPatternCn: {
      thoughts: ['冲突是正常的', '我们可以解决这个问题', '双方的观点都重要'],
      feelings: ['关注', '希望', '开放'],
      behaviors: ['花时间冷静下来', '沟通感受', '寻求理解']
    },
    relatedBiases: ['all-or-nothing', 'emotional-reasoning', 'personalization'],
    condition: 'depression'
  },
  {
    id: 'performance-anxiety',
    trigger: 'Preparing for a presentation or performance',
    triggerCn: '准备演讲或表演',
    unhealthyPattern: {
      thoughts: ['I\'m going to mess up', 'Everyone will judge me', 'I\'ll embarrass myself'],
      feelings: ['Terror', 'Nausea', 'Paralysis'],
      behaviors: ['Over-prepare obsessively', 'Avoid eye contact', 'Speak too fast']
    },
    unhealthyPatternCn: {
      thoughts: ['我会搞砸的', '每个人都会评判我', '我会出丑的'],
      feelings: ['恐惧', '恶心', '僵住'],
      behaviors: ['过度准备', '回避眼神接触', '说话太快']
    },
    healthyPattern: {
      thoughts: ['Some nervousness is normal', 'I\'m prepared', 'Most people want me to succeed'],
      feelings: ['Excitement', 'Confidence', 'Focus'],
      behaviors: ['Practice adequately', 'Use breathing techniques', 'Connect with audience']
    },
    healthyPatternCn: {
      thoughts: ['一些紧张是正常的', '我已经准备好了', '大多数人希望我成功'],
      feelings: ['兴奋', '自信', '专注'],
      behaviors: ['适度练习', '使用呼吸技巧', '与观众建立联系']
    },
    relatedBiases: ['fortune-telling', 'mind-reading', 'catastrophizing'],
    condition: 'anxiety'
  }
]

// 根据评估结果推荐相关场景
export function getRelevantScenarios(
  anxietyScore: number,
  depressionScore: number,
  stressScore: number
): CBTScenario[] {
  const conditions: ('anxiety' | 'depression' | 'stress')[] = []
  
  // 根据分数确定主要问题
  if (anxietyScore >= 5) conditions.push('anxiety')
  if (depressionScore >= 5) conditions.push('depression')
  if (stressScore >= 14) conditions.push('stress')
  
  // 如果没有明显问题，返回所有场景
  if (conditions.length === 0) return CBT_SCENARIOS
  
  // 返回相关场景
  return CBT_SCENARIOS.filter(s => conditions.includes(s.condition))
}
