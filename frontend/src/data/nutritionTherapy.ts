// ============================================
// Gut-Brain Axis Nutrition Therapy Module
// Science-based dietary interventions for mental health
// ============================================

export interface NutrientInfo {
  id: string
  name: string
  description: string
  mentalHealthBenefits: string[]
  foodSources: string[]
  dailyRecommendation: string
  deficiencySymptoms: string[]
  icon: string
}

export interface MealPlan {
  id: string
  name: string
  targetCondition: 'anxiety' | 'depression' | 'both'
  meals: {
    breakfast: MealItem[]
    lunch: MealItem[]
    dinner: MealItem[]
    snacks: MealItem[]
  }
  benefits: string[]
  tips: string[]
}

export interface MealItem {
  name: string
  description: string
  keyNutrients: string[]
  preparationTime: string
}

export interface FoodCategory {
  id: string
  name: string
  description: string
  icon: string
  color: string
  foods: FoodItem[]
  avoidFoods?: string[]
}

export interface FoodItem {
  name: string
  benefits: string[]
  servingSuggestion: string
}

export interface GutBrainFact {
  id: string
  title: string
  content: string
  source?: string
  icon: string
}

// ============================================
// GUT-BRAIN AXIS SCIENCE FACTS
// ============================================
export const GUT_BRAIN_FACTS: GutBrainFact[] = [
  {
    id: 'fact-1',
    title: 'The Second Brain',
    content: 'Your gut contains over 500 million neurons and produces 95% of your body\'s serotonin - the "happiness hormone". This enteric nervous system is often called your "second brain".',
    source: 'Nature Reviews Neuroscience',
    icon: 'Brain'
  },
  {
    id: 'fact-2',
    title: 'Microbiome-Mood Connection',
    content: 'Your gut microbiome (trillions of bacteria) directly communicates with your brain via the vagus nerve. Studies show that specific probiotic strains can reduce anxiety and depression symptoms by 30-50%.',
    source: 'Journal of Psychiatric Research',
    icon: 'Sparkles'
  },
  {
    id: 'fact-3',
    title: 'Inflammation Link',
    content: 'Chronic gut inflammation triggers brain inflammation, which is strongly linked to depression. Anti-inflammatory diets have been shown to reduce depression symptoms as effectively as some medications.',
    source: 'Molecular Psychiatry',
    icon: 'Shield'
  },
  {
    id: 'fact-4',
    title: 'Diet Changes Brain Structure',
    content: 'A Mediterranean diet for just 12 weeks can increase hippocampus volume (memory and emotion center) and reduce depression scores by 32%. Your food literally shapes your brain.',
    source: 'BMC Medicine',
    icon: 'TrendingUp'
  },
  {
    id: 'fact-5',
    title: 'Blood Sugar & Anxiety',
    content: 'Blood sugar spikes and crashes directly trigger anxiety symptoms. Stable blood sugar through balanced meals can reduce anxiety by up to 50% in some individuals.',
    source: 'Nutritional Neuroscience',
    icon: 'Activity'
  }
]

// ============================================
// KEY NUTRIENTS FOR MENTAL HEALTH
// ============================================
export const MENTAL_HEALTH_NUTRIENTS: NutrientInfo[] = [
  {
    id: 'omega3',
    name: 'Omega-3 Fatty Acids',
    description: 'Essential fats that reduce brain inflammation and support neurotransmitter function. EPA and DHA are particularly important for mental health.',
    mentalHealthBenefits: [
      'Reduces inflammation in the brain',
      'Supports serotonin and dopamine production',
      'Improves cell membrane fluidity for better neurotransmission',
      'Studies show 1-2g daily reduces depression symptoms by 50%'
    ],
    foodSources: ['Fatty fish (salmon, mackerel, sardines)', 'Walnuts', 'Flaxseeds', 'Chia seeds', 'Algae supplements'],
    dailyRecommendation: '1,000-2,000mg combined EPA/DHA',
    deficiencySymptoms: ['Low mood', 'Poor concentration', 'Dry skin', 'Fatigue', 'Anxiety'],
    icon: 'Fish'
  },
  {
    id: 'vitaminD',
    name: 'Vitamin D',
    description: 'The "sunshine vitamin" acts as a neurosteroid in the brain, regulating mood, cognition, and neuroprotection.',
    mentalHealthBenefits: [
      'Activates genes that release serotonin',
      'Reduces brain inflammation',
      'Protects neurons from damage',
      'Low levels linked to 14x higher depression risk'
    ],
    foodSources: ['Sunlight exposure', 'Fatty fish', 'Egg yolks', 'Fortified foods', 'Mushrooms exposed to UV'],
    dailyRecommendation: '1,000-4,000 IU (get levels tested)',
    deficiencySymptoms: ['Depression', 'Fatigue', 'Muscle weakness', 'Bone pain', 'Frequent illness'],
    icon: 'Sun'
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    description: 'The "relaxation mineral" involved in 300+ enzymatic reactions. Critical for GABA production (calming neurotransmitter) and stress response.',
    mentalHealthBenefits: [
      'Increases GABA (calming neurotransmitter)',
      'Regulates HPA axis (stress response)',
      'Reduces cortisol levels',
      '450mg daily shown to be as effective as antidepressants for mild-moderate depression'
    ],
    foodSources: ['Dark leafy greens', 'Pumpkin seeds', 'Dark chocolate', 'Almonds', 'Avocados', 'Bananas'],
    dailyRecommendation: '400-600mg (glycinate or threonate forms best absorbed)',
    deficiencySymptoms: ['Anxiety', 'Insomnia', 'Muscle cramps', 'Irritability', 'Heart palpitations'],
    icon: 'Leaf'
  },
  {
    id: 'bVitamins',
    name: 'B Vitamins Complex',
    description: 'Essential for neurotransmitter synthesis, energy production, and methylation. B6, B9 (folate), and B12 are especially critical.',
    mentalHealthBenefits: [
      'B6: Converts tryptophan to serotonin',
      'B9 (Folate): Required for dopamine and serotonin synthesis',
      'B12: Maintains myelin sheath and prevents nerve damage',
      'Deficiency can mimic depression and anxiety'
    ],
    foodSources: ['Whole grains', 'Eggs', 'Legumes', 'Leafy greens', 'Meat and poultry', 'Nutritional yeast'],
    dailyRecommendation: 'B6: 25-50mg, Folate: 400-800mcg, B12: 500-1000mcg',
    deficiencySymptoms: ['Fatigue', 'Depression', 'Confusion', 'Numbness/tingling', 'Anemia'],
    icon: 'Zap'
  },
  {
    id: 'zinc',
    name: 'Zinc',
    description: 'Essential mineral concentrated in the brain, particularly in areas controlling emotion. Critical for neurotransmitter function and neuroplasticity.',
    mentalHealthBenefits: [
      'Modulates NMDA receptors (learning and memory)',
      'Supports BDNF production (brain growth factor)',
      'Anti-inflammatory effects in the brain',
      'Low zinc linked to treatment-resistant depression'
    ],
    foodSources: ['Oysters', 'Beef', 'Pumpkin seeds', 'Chickpeas', 'Cashews', 'Crab'],
    dailyRecommendation: '15-30mg daily',
    deficiencySymptoms: ['Depression', 'Loss of appetite', 'Impaired taste/smell', 'Slow wound healing', 'Hair loss'],
    icon: 'Shield'
  },
  {
    id: 'probiotics',
    name: 'Probiotics (Psychobiotics)',
    description: 'Beneficial bacteria that directly influence brain function through the gut-brain axis. Specific strains have been shown to reduce anxiety and depression.',
    mentalHealthBenefits: [
      'Produce neurotransmitters (GABA, serotonin, dopamine)',
      'Reduce gut inflammation that affects the brain',
      'Strengthen gut barrier to prevent "leaky gut"',
      'L. rhamnosus and B. longum strains reduce anxiety by 30%'
    ],
    foodSources: ['Yogurt with live cultures', 'Kefir', 'Sauerkraut', 'Kimchi', 'Miso', 'Kombucha'],
    dailyRecommendation: '10-50 billion CFU with multiple strains',
    deficiencySymptoms: ['Digestive issues', 'Frequent infections', 'Mood swings', 'Brain fog', 'Food sensitivities'],
    icon: 'Heart'
  },
  {
    id: 'tryptophan',
    name: 'Tryptophan',
    description: 'Essential amino acid that is the precursor to serotonin. Your body cannot make it - must come from food.',
    mentalHealthBenefits: [
      'Direct precursor to serotonin synthesis',
      'Converts to melatonin for sleep',
      'Reduces anxiety and improves mood',
      'Best absorbed with carbohydrates'
    ],
    foodSources: ['Turkey', 'Chicken', 'Eggs', 'Cheese', 'Tofu', 'Salmon', 'Nuts and seeds'],
    dailyRecommendation: '250-425mg daily (from food)',
    deficiencySymptoms: ['Low mood', 'Anxiety', 'Insomnia', 'Carbohydrate cravings', 'Irritability'],
    icon: 'Moon'
  }
]

// ============================================
// FOOD CATEGORIES FOR MENTAL HEALTH
// ============================================
export const FOOD_CATEGORIES: FoodCategory[] = [
  {
    id: 'anti-inflammatory',
    name: 'Anti-Inflammatory Foods',
    description: 'Foods that reduce chronic inflammation linked to depression and anxiety',
    icon: 'Shield',
    color: 'green',
    foods: [
      { name: 'Fatty Fish', benefits: ['Omega-3s reduce brain inflammation', 'Supports neurotransmitter function'], servingSuggestion: '2-3 servings per week' },
      { name: 'Berries', benefits: ['Anthocyanins cross blood-brain barrier', 'Powerful antioxidants'], servingSuggestion: '1 cup daily' },
      { name: 'Leafy Greens', benefits: ['Folate for serotonin synthesis', 'Magnesium for relaxation'], servingSuggestion: '2+ cups daily' },
      { name: 'Turmeric', benefits: ['Curcumin reduces brain inflammation', 'Boosts BDNF'], servingSuggestion: '1 tsp with black pepper daily' },
      { name: 'Extra Virgin Olive Oil', benefits: ['Oleocanthal has ibuprofen-like effects', 'Supports brain cell membranes'], servingSuggestion: '2-3 tbsp daily' }
    ],
    avoidFoods: ['Processed meats', 'Refined sugars', 'Trans fats', 'Excessive alcohol']
  },
  {
    id: 'gut-healing',
    name: 'Gut-Healing Foods',
    description: 'Foods that support a healthy microbiome and gut lining',
    icon: 'Heart',
    color: 'purple',
    foods: [
      { name: 'Fermented Foods', benefits: ['Introduce beneficial bacteria', 'Produce short-chain fatty acids'], servingSuggestion: '1-2 servings daily' },
      { name: 'Prebiotic Fiber', benefits: ['Feeds good bacteria', 'Found in garlic, onions, bananas'], servingSuggestion: '25-35g fiber daily' },
      { name: 'Bone Broth', benefits: ['Collagen heals gut lining', 'L-glutamine for gut repair'], servingSuggestion: '1 cup daily' },
      { name: 'Ginger', benefits: ['Soothes digestive tract', 'Anti-inflammatory'], servingSuggestion: '1-2 inches fresh daily' },
      { name: 'Slippery Elm', benefits: ['Coats and soothes gut lining', 'Prebiotic effects'], servingSuggestion: 'As tea or supplement' }
    ],
    avoidFoods: ['Artificial sweeteners', 'Emulsifiers', 'Excessive NSAIDs', 'Antibiotics (unless necessary)']
  },
  {
    id: 'blood-sugar',
    name: 'Blood Sugar Stabilizing',
    description: 'Foods that prevent the blood sugar spikes and crashes that trigger anxiety',
    icon: 'Activity',
    color: 'blue',
    foods: [
      { name: 'Complex Carbohydrates', benefits: ['Slow, steady energy release', 'Support serotonin production'], servingSuggestion: 'Choose whole grains over refined' },
      { name: 'Protein with Every Meal', benefits: ['Slows glucose absorption', 'Provides amino acids for neurotransmitters'], servingSuggestion: '20-30g per meal' },
      { name: 'Healthy Fats', benefits: ['Slow digestion', 'Support brain function'], servingSuggestion: 'Include with each meal' },
      { name: 'Cinnamon', benefits: ['Improves insulin sensitivity', 'Reduces blood sugar spikes'], servingSuggestion: '1/2 - 1 tsp daily' },
      { name: 'Apple Cider Vinegar', benefits: ['Reduces post-meal glucose spike', 'Supports gut health'], servingSuggestion: '1-2 tbsp before meals' }
    ],
    avoidFoods: ['Refined sugars', 'White bread/pasta', 'Sugary drinks', 'Skipping meals']
  },
  {
    id: 'calming',
    name: 'Calming & Sleep-Supporting',
    description: 'Foods that promote relaxation and quality sleep',
    icon: 'Moon',
    color: 'indigo',
    foods: [
      { name: 'Chamomile Tea', benefits: ['Apigenin binds to GABA receptors', 'Reduces anxiety'], servingSuggestion: '1-2 cups, especially evening' },
      { name: 'Tart Cherries', benefits: ['Natural melatonin source', 'Anti-inflammatory'], servingSuggestion: '1 cup or juice before bed' },
      { name: 'Magnesium-Rich Foods', benefits: ['Activates parasympathetic nervous system', 'Muscle relaxation'], servingSuggestion: 'Dark chocolate, pumpkin seeds, spinach' },
      { name: 'Kiwi', benefits: ['Serotonin and antioxidants', 'Improves sleep onset'], servingSuggestion: '2 kiwis 1 hour before bed' },
      { name: 'Passionflower Tea', benefits: ['Increases GABA in brain', 'Reduces anxiety'], servingSuggestion: '1 cup in evening' }
    ],
    avoidFoods: ['Caffeine after 2pm', 'Alcohol before bed', 'Heavy meals late at night', 'Spicy foods at dinner']
  }
]

// ============================================
// SAMPLE MEAL PLANS
// ============================================
export const MEAL_PLANS: MealPlan[] = [
  {
    id: 'anxiety-relief',
    name: 'Anxiety Relief Meal Plan',
    targetCondition: 'anxiety',
    meals: {
      breakfast: [
        { name: 'Overnight Oats with Berries', description: 'Steel-cut oats soaked overnight with chia seeds, topped with blueberries and walnuts', keyNutrients: ['Complex carbs', 'Omega-3s', 'Antioxidants'], preparationTime: '5 min (night before)' },
        { name: 'Green Smoothie', description: 'Spinach, banana, almond butter, and kefir', keyNutrients: ['Magnesium', 'Probiotics', 'Potassium'], preparationTime: '5 min' }
      ],
      lunch: [
        { name: 'Mediterranean Salad', description: 'Mixed greens, chickpeas, cucumber, tomatoes, feta, olive oil dressing', keyNutrients: ['Fiber', 'Protein', 'Healthy fats'], preparationTime: '10 min' },
        { name: 'Salmon Wrap', description: 'Whole grain wrap with wild salmon, avocado, and leafy greens', keyNutrients: ['Omega-3s', 'B vitamins', 'Fiber'], preparationTime: '10 min' }
      ],
      dinner: [
        { name: 'Baked Salmon with Vegetables', description: 'Wild salmon with roasted broccoli, sweet potato, and turmeric', keyNutrients: ['Omega-3s', 'Vitamin D', 'Anti-inflammatory compounds'], preparationTime: '30 min' },
        { name: 'Turkey Stir-Fry', description: 'Ground turkey with colorful vegetables, ginger, and brown rice', keyNutrients: ['Tryptophan', 'B vitamins', 'Complex carbs'], preparationTime: '25 min' }
      ],
      snacks: [
        { name: 'Handful of Walnuts', description: 'Raw walnuts (about 1/4 cup)', keyNutrients: ['Omega-3s', 'Magnesium'], preparationTime: '0 min' },
        { name: 'Greek Yogurt with Honey', description: 'Plain Greek yogurt with a drizzle of raw honey', keyNutrients: ['Probiotics', 'Protein', 'Prebiotics'], preparationTime: '2 min' },
        { name: 'Dark Chocolate', description: '1-2 squares of 70%+ dark chocolate', keyNutrients: ['Magnesium', 'Antioxidants'], preparationTime: '0 min' }
      ]
    },
    benefits: [
      'Stabilizes blood sugar to prevent anxiety spikes',
      'Rich in omega-3s to reduce brain inflammation',
      'High in magnesium for natural calming effect',
      'Includes probiotics for gut-brain axis support'
    ],
    tips: [
      'Eat regular meals - don\'t skip breakfast',
      'Limit caffeine to morning only',
      'Stay hydrated - dehydration increases cortisol',
      'Avoid alcohol - it disrupts GABA and sleep'
    ]
  },
  {
    id: 'depression-support',
    name: 'Mood-Boosting Meal Plan',
    targetCondition: 'depression',
    meals: {
      breakfast: [
        { name: 'Eggs with Avocado Toast', description: 'Two eggs any style on whole grain toast with mashed avocado', keyNutrients: ['Choline', 'B vitamins', 'Healthy fats'], preparationTime: '10 min' },
        { name: 'Protein Smoothie Bowl', description: 'Banana, spinach, protein powder, topped with pumpkin seeds and berries', keyNutrients: ['Protein', 'Magnesium', 'Antioxidants'], preparationTime: '5 min' }
      ],
      lunch: [
        { name: 'Lentil Soup', description: 'Hearty lentil soup with vegetables and turmeric', keyNutrients: ['Folate', 'Iron', 'Fiber', 'Anti-inflammatory'], preparationTime: '30 min (batch cook)' },
        { name: 'Tuna Salad', description: 'Wild tuna on mixed greens with olive oil and lemon', keyNutrients: ['Omega-3s', 'Protein', 'Vitamin D'], preparationTime: '10 min' }
      ],
      dinner: [
        { name: 'Chicken with Quinoa', description: 'Grilled chicken breast with quinoa and roasted vegetables', keyNutrients: ['Tryptophan', 'Complete protein', 'B vitamins'], preparationTime: '35 min' },
        { name: 'Mackerel with Sweet Potato', description: 'Baked mackerel with mashed sweet potato and steamed greens', keyNutrients: ['Omega-3s', 'Vitamin D', 'Complex carbs'], preparationTime: '30 min' }
      ],
      snacks: [
        { name: 'Brazil Nuts', description: '2-3 Brazil nuts (selenium source)', keyNutrients: ['Selenium', 'Healthy fats'], preparationTime: '0 min' },
        { name: 'Banana with Almond Butter', description: 'Medium banana with 1 tbsp almond butter', keyNutrients: ['Tryptophan', 'Magnesium', 'B6'], preparationTime: '2 min' },
        { name: 'Fermented Vegetables', description: 'Small serving of sauerkraut or kimchi', keyNutrients: ['Probiotics', 'Vitamin C'], preparationTime: '0 min' }
      ]
    },
    benefits: [
      'High in omega-3s shown to reduce depression by 50%',
      'Rich in folate and B12 for neurotransmitter synthesis',
      'Includes tryptophan-rich foods for serotonin production',
      'Anti-inflammatory focus to reduce brain inflammation'
    ],
    tips: [
      'Get morning sunlight while eating breakfast (vitamin D)',
      'Eat protein at every meal for steady energy',
      'Include fermented foods daily for gut health',
      'Avoid processed foods and refined sugars'
    ]
  }
]

// ============================================
// FOODS TO AVOID
// ============================================
export const FOODS_TO_AVOID = [
  {
    category: 'Refined Sugars',
    reason: 'Cause blood sugar spikes and crashes that trigger anxiety. Promote inflammation. Feed harmful gut bacteria.',
    examples: ['Candy', 'Soda', 'Pastries', 'White bread', 'Most breakfast cereals'],
    alternative: 'Choose whole fruits, dark chocolate, or small amounts of raw honey'
  },
  {
    category: 'Processed Foods',
    reason: 'Contain additives, preservatives, and emulsifiers that damage gut lining and disrupt microbiome.',
    examples: ['Fast food', 'Packaged snacks', 'Frozen dinners', 'Processed meats'],
    alternative: 'Cook simple meals from whole ingredients'
  },
  {
    category: 'Excessive Caffeine',
    reason: 'Triggers anxiety symptoms, disrupts sleep, depletes magnesium, and increases cortisol.',
    examples: ['More than 2 cups coffee', 'Energy drinks', 'Caffeine pills'],
    alternative: 'Limit to 1-2 cups before noon. Try green tea for gentler caffeine with L-theanine.'
  },
  {
    category: 'Alcohol',
    reason: 'Disrupts GABA receptors, impairs sleep quality, depletes B vitamins, and increases anxiety the next day.',
    examples: ['Beer', 'Wine', 'Spirits', 'Cocktails'],
    alternative: 'Sparkling water with lemon, kombucha, or herbal tea'
  },
  {
    category: 'Artificial Sweeteners',
    reason: 'Disrupt gut microbiome, may increase anxiety, and trick the brain\'s reward system.',
    examples: ['Aspartame', 'Sucralose', 'Saccharin', 'Diet sodas'],
    alternative: 'Stevia, monk fruit, or small amounts of real sugar'
  },
  {
    category: 'Trans Fats & Seed Oils',
    reason: 'Promote inflammation, damage cell membranes, and are linked to depression.',
    examples: ['Margarine', 'Fried foods', 'Many packaged baked goods', 'Vegetable oils'],
    alternative: 'Olive oil, avocado oil, coconut oil, butter from grass-fed cows'
  }
]

// ============================================
// QUICK NUTRITION TIPS
// ============================================
export const QUICK_NUTRITION_TIPS = [
  {
    title: 'Start with Breakfast',
    tip: 'A protein-rich breakfast stabilizes blood sugar and mood for the entire day. Never skip it.',
    icon: 'Sunrise'
  },
  {
    title: 'Eat the Rainbow',
    tip: 'Different colored vegetables contain different phytonutrients that support brain health. Aim for 5+ colors daily.',
    icon: 'Palette'
  },
  {
    title: 'Hydrate Your Brain',
    tip: 'Your brain is 75% water. Even mild dehydration increases cortisol and anxiety. Aim for 8+ glasses daily.',
    icon: 'Droplet'
  },
  {
    title: 'Ferment Something',
    tip: 'Add one fermented food daily: yogurt, kefir, sauerkraut, kimchi, or kombucha. Your gut bacteria will thank you.',
    icon: 'Sparkles'
  },
  {
    title: 'Omega-3 Priority',
    tip: 'Eat fatty fish 2-3x per week or supplement with quality fish oil. This single change can reduce depression symptoms by 50%.',
    icon: 'Fish'
  },
  {
    title: 'Magnesium at Night',
    tip: 'Take magnesium glycinate before bed. It promotes relaxation, improves sleep, and most people are deficient.',
    icon: 'Moon'
  }
]

// Helper functions
export function getNutrientById(id: string): NutrientInfo | undefined {
  return MENTAL_HEALTH_NUTRIENTS.find(n => n.id === id)
}

export function getMealPlanByCondition(condition: 'anxiety' | 'depression'): MealPlan | undefined {
  return MEAL_PLANS.find(p => p.targetCondition === condition || p.targetCondition === 'both')
}

export function getFoodCategoryById(id: string): FoodCategory | undefined {
  return FOOD_CATEGORIES.find(c => c.id === id)
}
