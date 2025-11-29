// ============================================
// 认知偏差数据库 - 通用可扩展设计
// ============================================

export interface CognitiveBias {
  id: string
  name: string
  nameCn: string
  category: 'thinking' | 'emotional' | 'behavioral' | 'social'
  description: string
  descriptionCn: string
  examples: string[]
  examplesCn: string[]
  mentalHealthImpact: {
    anxiety: number  // 0-10 影响程度
    depression: number
    stress: number
  }
  challengingQuestions: string[]
  challengingQuestionsCn: string[]
  reframingStrategies: string[]
  reframingStrategiesCn: string[]
}

export const COGNITIVE_BIASES: CognitiveBias[] = [
  {
    id: 'all-or-nothing',
    name: 'All-or-Nothing Thinking',
    nameCn: '非黑即白思维',
    category: 'thinking',
    description: 'Seeing things in black-and-white categories.',
    descriptionCn: '用极端的方式看待事物，非此即彼。如果情况不完美，就认为是彻底的失败。',
    examples: ['I made one mistake, so I\'m a complete failure'],
    examplesCn: ['我犯了一个错误，所以我是个彻底的失败者', '如果不能做到完美，就没有意义去尝试'],
    mentalHealthImpact: { anxiety: 8, depression: 9, stress: 7 },
    challengingQuestions: ['Is there any middle ground?', 'What would I say to a friend?'],
    challengingQuestionsCn: ['有没有中间地带？', '如果朋友遇到这种情况，我会怎么说？'],
    reframingStrategies: ['Use a scale of 0-100 instead of pass/fail'],
    reframingStrategiesCn: ['用0-100的量表代替通过/失败的二分法', '寻找部分成功和小胜利']
  },
  {
    id: 'catastrophizing',
    name: 'Catastrophizing',
    nameCn: '灾难化思维',
    category: 'thinking',
    description: 'Expecting the worst possible outcome.',
    descriptionCn: '在任何情况下都预期最坏的结果，把事情夸大到不成比例。',
    examples: ['If I fail this test, my life is over'],
    examplesCn: ['如果我考试失败，我的人生就完了', '这个头痛一定是脑瘤'],
    mentalHealthImpact: { anxiety: 10, depression: 7, stress: 9 },
    challengingQuestions: ['What\'s the most likely outcome?', 'How many times has the worst happened?'],
    challengingQuestionsCn: ['最可能的结果是什么？', '最坏的情况实际发生过多少次？'],
    reframingStrategies: ['Calculate actual probability of worst outcome'],
    reframingStrategiesCn: ['计算最坏结果的实际概率', '问自己：5年后这件事还重要吗？']
  },
  {
    id: 'mind-reading',
    name: 'Mind Reading',
    nameCn: '读心术',
    category: 'social',
    description: 'Assuming you know what others think without evidence.',
    descriptionCn: '在没有证据的情况下假设自己知道别人在想什么，通常假设他们对你有负面看法。',
    examples: ['They think I\'m stupid'],
    examplesCn: ['他们觉得我很蠢', '派对上每个人都注意到了我的错误'],
    mentalHealthImpact: { anxiety: 9, depression: 6, stress: 8 },
    challengingQuestions: ['What evidence do I have?', 'Have I asked them directly?'],
    challengingQuestionsCn: ['我有什么证据支持这个想法？', '我有没有直接问过他们？'],
    reframingStrategies: ['Gather actual evidence before concluding'],
    reframingStrategiesCn: ['在下结论之前收集实际证据', '考虑其他可能的解释']
  },
  {
    id: 'emotional-reasoning',
    name: 'Emotional Reasoning',
    nameCn: '情绪推理',
    category: 'emotional',
    description: 'Believing feelings are facts.',
    descriptionCn: '因为你有某种感觉，就相信它一定是真的。"我感觉是这样，所以它就是这样。"',
    examples: ['I feel anxious, so something bad must happen'],
    examplesCn: ['我感到焦虑，所以一定有坏事要发生', '我感到没有价值，所以我一定是没有价值的'],
    mentalHealthImpact: { anxiety: 8, depression: 9, stress: 7 },
    challengingQuestions: ['Are feelings always facts?', 'What evidence contradicts this feeling?'],
    challengingQuestionsCn: ['感觉总是事实吗？', '有什么证据与这种感觉相矛盾？'],
    reframingStrategies: ['Separate feelings from facts'],
    reframingStrategiesCn: ['将感觉与事实分开', '记住：情绪是暂时的状态，不是永恒的真理']
  },
  {
    id: 'should-statements',
    name: 'Should Statements',
    nameCn: '"应该"陈述',
    category: 'thinking',
    description: 'Having rigid rules about how you or others should behave.',
    descriptionCn: '对自己或他人"应该"如何行为有僵化的规则。当规则被打破时，感到沮丧或内疚。',
    examples: ['I should always be productive'],
    examplesCn: ['我应该总是很有效率', '他们应该不用我说就知道我需要什么'],
    mentalHealthImpact: { anxiety: 7, depression: 8, stress: 9 },
    challengingQuestions: ['Where does this rule come from?', 'Is this rule realistic?'],
    challengingQuestionsCn: ['这个规则从哪里来的？', '这个规则现实且有帮助吗？'],
    reframingStrategies: ['Replace "should" with "I would prefer"'],
    reframingStrategiesCn: ['把"应该"换成"我更希望"', '当规则被打破时，练习自我同情']
  },
  {
    id: 'personalization',
    name: 'Personalization',
    nameCn: '个人化归因',
    category: 'social',
    description: 'Taking excessive responsibility for events outside your control.',
    descriptionCn: '对自己无法控制的事件承担过多责任，或相信别人所做的一切都是对你的反应。',
    examples: ['My child failed because I\'m a bad parent'],
    examplesCn: ['我的孩子考试不及格是因为我是个坏父母', '项目失败是因为我'],
    mentalHealthImpact: { anxiety: 7, depression: 8, stress: 8 },
    challengingQuestions: ['What other factors contributed?', 'Am I really the only cause?'],
    challengingQuestionsCn: ['还有什么其他因素起了作用？', '实际上有多少责任是我的？'],
    reframingStrategies: ['List all factors that contributed'],
    reframingStrategiesCn: ['列出所有导致结果的因素', '认识到什么在你的控制范围内']
  },
  {
    id: 'mental-filter',
    name: 'Mental Filter',
    nameCn: '心理过滤',
    category: 'thinking',
    description: 'Focusing exclusively on negative details.',
    descriptionCn: '只关注负面细节，同时过滤掉情况的所有积极方面。',
    examples: ['I got 9 positive reviews and 1 negative - I\'m terrible'],
    examplesCn: ['我得到了9个正面评价和1个负面评价——我工作做得很糟糕'],
    mentalHealthImpact: { anxiety: 7, depression: 9, stress: 6 },
    challengingQuestions: ['What positive aspects am I ignoring?'],
    challengingQuestionsCn: ['我忽略了哪些积极的方面？', '如果我看全局，我会看到什么？'],
    reframingStrategies: ['Keep a daily gratitude journal'],
    reframingStrategiesCn: ['保持每日感恩日记', '每发现一个负面，找三个正面']
  },
  {
    id: 'fortune-telling',
    name: 'Fortune Telling',
    nameCn: '预言未来',
    category: 'thinking',
    description: 'Predicting things will turn out badly without evidence.',
    descriptionCn: '在没有充分证据的情况下预测事情会变糟。',
    examples: ['I know I\'m going to fail the interview'],
    examplesCn: ['我知道我面试会失败', '我永远学不会这个技能'],
    mentalHealthImpact: { anxiety: 9, depression: 7, stress: 8 },
    challengingQuestions: ['Can I really predict the future?', 'Have my predictions been accurate?'],
    challengingQuestionsCn: ['我真的能预测未来吗？', '我过去的消极预测准确吗？'],
    reframingStrategies: ['Track predictions and actual outcomes'],
    reframingStrategiesCn: ['追踪你的预测和实际结果', '专注于当下能控制的事情']
  },
  {
    id: 'labeling',
    name: 'Labeling',
    nameCn: '贴标签',
    category: 'thinking',
    description: 'Attaching negative labels based on single events.',
    descriptionCn: '基于单一事件或行为给自己或他人贴上负面标签。',
    examples: ['I made a mistake, so I\'m a loser'],
    examplesCn: ['我犯了一个错误，所以我是个失败者'],
    mentalHealthImpact: { anxiety: 6, depression: 9, stress: 7 },
    challengingQuestions: ['Does one action define a whole person?'],
    challengingQuestionsCn: ['一个行为能定义一个完整的人吗？'],
    reframingStrategies: ['Use "I did X" instead of "I am X"'],
    reframingStrategiesCn: ['用"我做了X"代替"我是X"', '记住人是复杂和多面的']
  },
  {
    id: 'discounting-positives',
    name: 'Discounting the Positive',
    nameCn: '贬低正面',
    category: 'emotional',
    description: 'Dismissing positive experiences as not counting.',
    descriptionCn: '否定积极的经历或成就，认为它们不算数或不重要。',
    examples: ['They only complimented me to be nice'],
    examplesCn: ['他们夸我只是出于礼貌', '那次成功只是运气，不是能力'],
    mentalHealthImpact: { anxiety: 5, depression: 9, stress: 6 },
    challengingQuestions: ['Why am I dismissing this positive?'],
    challengingQuestionsCn: ['我为什么要否定这个积极的事情？'],
    reframingStrategies: ['Keep a success journal'],
    reframingStrategiesCn: ['保持成功日记', '练习说"谢谢"而不加限定词']
  }
]
