"""
Initialize standard assessment types (GAD-7, PHQ-9, etc.)

🎯 遵循第一性原则：通用性和泛化能力
- 标准化的评估量表
- 可扩展的评分规则
- 多语言支持准备
"""
from django.core.management.base import BaseCommand
from apps.assessments.models import AssessmentType


class Command(BaseCommand):
    help = 'Initialize standard assessment types'
    
    def handle(self, *args, **options):
        self.stdout.write('Initializing assessment types...')
        
        # GAD-7 (Generalized Anxiety Disorder)
        gad7, created = AssessmentType.objects.update_or_create(
            code='GAD7',
            defaults={
                'name': 'Generalized Anxiety Disorder 7-item (GAD-7)',
                'description': 'A brief measure for assessing generalized anxiety disorder.',
                'category': 'anxiety',
                'estimated_duration_minutes': 3,
                'recommended_frequency_days': 14,
                'has_suicide_risk_question': False,
                'questions': [
                    {
                        'id': 1,
                        'text': 'Feeling nervous, anxious, or on edge',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 2,
                        'text': 'Not being able to stop or control worrying',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 3,
                        'text': 'Worrying too much about different things',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 4,
                        'text': 'Trouble relaxing',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 5,
                        'text': 'Being so restless that it is hard to sit still',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 6,
                        'text': 'Becoming easily annoyed or irritable',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 7,
                        'text': 'Feeling afraid, as if something awful might happen',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    }
                ],
                'scoring_rules': {
                    'max_score': 21,
                    'thresholds': [
                        {'min': 0, 'max': 4, 'level': 'minimal', 'label': 'Minimal Anxiety'},
                        {'min': 5, 'max': 9, 'level': 'mild', 'label': 'Mild Anxiety'},
                        {'min': 10, 'max': 14, 'level': 'moderate', 'label': 'Moderate Anxiety'},
                        {'min': 15, 'max': 21, 'level': 'severe', 'label': 'Severe Anxiety'}
                    ],
                    'interpretations': {
                        'minimal': 'Your anxiety symptoms are minimal. Continue monitoring.',
                        'mild': 'You are experiencing mild anxiety. Consider self-help strategies.',
                        'moderate': 'You are experiencing moderate anxiety. Professional support may be helpful.',
                        'severe': 'You are experiencing severe anxiety. We recommend speaking with a professional.'
                    }
                },
                'is_active': True
            }
        )
        self.stdout.write(f'  GAD-7: {"Created" if created else "Updated"}')
        
        # PHQ-9 (Patient Health Questionnaire)
        phq9, created = AssessmentType.objects.update_or_create(
            code='PHQ9',
            defaults={
                'name': 'Patient Health Questionnaire-9 (PHQ-9)',
                'description': 'A multipurpose instrument for screening, diagnosing, monitoring and measuring the severity of depression.',
                'category': 'depression',
                'estimated_duration_minutes': 3,
                'recommended_frequency_days': 14,
                'has_suicide_risk_question': True,
                'suicide_risk_question_index': 8,  # Question 9 (0-indexed)
                'suicide_risk_threshold': 1,
                'questions': [
                    {
                        'id': 1,
                        'text': 'Little interest or pleasure in doing things',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 2,
                        'text': 'Feeling down, depressed, or hopeless',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 3,
                        'text': 'Trouble falling or staying asleep, or sleeping too much',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 4,
                        'text': 'Feeling tired or having little energy',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 5,
                        'text': 'Poor appetite or overeating',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 6,
                        'text': 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 7,
                        'text': 'Trouble concentrating on things, such as reading the newspaper or watching television',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 8,
                        'text': 'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ]
                    },
                    {
                        'id': 9,
                        'text': 'Thoughts that you would be better off dead or of hurting yourself in some way',
                        'options': [
                            {'value': 0, 'label': 'Not at all'},
                            {'value': 1, 'label': 'Several days'},
                            {'value': 2, 'label': 'More than half the days'},
                            {'value': 3, 'label': 'Nearly every day'}
                        ],
                        'is_suicide_risk_question': True
                    }
                ],
                'scoring_rules': {
                    'max_score': 27,
                    'thresholds': [
                        {'min': 0, 'max': 4, 'level': 'minimal', 'label': 'Minimal Depression'},
                        {'min': 5, 'max': 9, 'level': 'mild', 'label': 'Mild Depression'},
                        {'min': 10, 'max': 14, 'level': 'moderate', 'label': 'Moderate Depression'},
                        {'min': 15, 'max': 19, 'level': 'moderately_severe', 'label': 'Moderately Severe Depression'},
                        {'min': 20, 'max': 27, 'level': 'severe', 'label': 'Severe Depression'}
                    ],
                    'interpretations': {
                        'minimal': 'Your depression symptoms are minimal. Continue monitoring.',
                        'mild': 'You are experiencing mild depression. Self-help strategies may be beneficial.',
                        'moderate': 'You are experiencing moderate depression. Consider speaking with a professional.',
                        'moderately_severe': 'You are experiencing moderately severe depression. Professional support is recommended.',
                        'severe': 'You are experiencing severe depression. Please seek professional help.'
                    }
                },
                'is_active': True
            }
        )
        self.stdout.write(f'  PHQ-9: {"Created" if created else "Updated"}')
        
        # PSS-10 (Perceived Stress Scale)
        pss10, created = AssessmentType.objects.update_or_create(
            code='PSS10',
            defaults={
                'name': 'Perceived Stress Scale (PSS-10)',
                'description': 'A measure of the degree to which situations in life are appraised as stressful.',
                'category': 'stress',
                'estimated_duration_minutes': 5,
                'recommended_frequency_days': 30,
                'has_suicide_risk_question': False,
                'questions': [
                    {
                        'id': 1,
                        'text': 'In the last month, how often have you been upset because of something that happened unexpectedly?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    },
                    {
                        'id': 2,
                        'text': 'In the last month, how often have you felt that you were unable to control the important things in your life?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    },
                    {
                        'id': 3,
                        'text': 'In the last month, how often have you felt nervous and stressed?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    },
                    {
                        'id': 4,
                        'text': 'In the last month, how often have you felt confident about your ability to handle your personal problems?',
                        'options': [
                            {'value': 4, 'label': 'Never'},
                            {'value': 3, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 1, 'label': 'Fairly Often'},
                            {'value': 0, 'label': 'Very Often'}
                        ],
                        'reverse_scored': True
                    },
                    {
                        'id': 5,
                        'text': 'In the last month, how often have you felt that things were going your way?',
                        'options': [
                            {'value': 4, 'label': 'Never'},
                            {'value': 3, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 1, 'label': 'Fairly Often'},
                            {'value': 0, 'label': 'Very Often'}
                        ],
                        'reverse_scored': True
                    },
                    {
                        'id': 6,
                        'text': 'In the last month, how often have you found that you could not cope with all the things that you had to do?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    },
                    {
                        'id': 7,
                        'text': 'In the last month, how often have you been able to control irritations in your life?',
                        'options': [
                            {'value': 4, 'label': 'Never'},
                            {'value': 3, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 1, 'label': 'Fairly Often'},
                            {'value': 0, 'label': 'Very Often'}
                        ],
                        'reverse_scored': True
                    },
                    {
                        'id': 8,
                        'text': 'In the last month, how often have you felt that you were on top of things?',
                        'options': [
                            {'value': 4, 'label': 'Never'},
                            {'value': 3, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 1, 'label': 'Fairly Often'},
                            {'value': 0, 'label': 'Very Often'}
                        ],
                        'reverse_scored': True
                    },
                    {
                        'id': 9,
                        'text': 'In the last month, how often have you been angered because of things that happened that were outside of your control?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    },
                    {
                        'id': 10,
                        'text': 'In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?',
                        'options': [
                            {'value': 0, 'label': 'Never'},
                            {'value': 1, 'label': 'Almost Never'},
                            {'value': 2, 'label': 'Sometimes'},
                            {'value': 3, 'label': 'Fairly Often'},
                            {'value': 4, 'label': 'Very Often'}
                        ]
                    }
                ],
                'scoring_rules': {
                    'max_score': 40,
                    'thresholds': [
                        {'min': 0, 'max': 13, 'level': 'low', 'label': 'Low Stress'},
                        {'min': 14, 'max': 26, 'level': 'moderate', 'label': 'Moderate Stress'},
                        {'min': 27, 'max': 40, 'level': 'high', 'label': 'High Stress'}
                    ],
                    'interpretations': {
                        'low': 'Your stress levels are low. Keep up your healthy coping strategies.',
                        'moderate': 'You are experiencing moderate stress. Consider stress management techniques.',
                        'high': 'You are experiencing high stress. Professional support may be beneficial.'
                    }
                },
                'is_active': True
            }
        )
        self.stdout.write(f'  PSS-10: {"Created" if created else "Updated"}')
        
        # Worry Pathway Assessment (Based on Dr. Catherine Pittman's research)
        worry_pathway, created = AssessmentType.objects.update_or_create(
            code='WORRY-PATHWAY',
            defaults={
                'name': 'Worry Pathway Assessment',
                'description': 'Discover whether your anxiety originates from the Cortex (thinking/worry) or Amygdala (emotional/physical) pathway. Based on neuroscience research by Dr. Catherine Pittman.',
                'category': 'anxiety',
                'estimated_duration_minutes': 10,
                'recommended_frequency_days': 30,
                'has_suicide_risk_question': False,
                'questions': [],  # Questions are handled in frontend
                'scoring_rules': {
                    'max_score': 60,  # 20 questions * 3 max per question
                    'pathways': ['cortex', 'amygdala', 'mixed'],
                    'thresholds': [
                        {'min': 0, 'max': 15, 'level': 'minimal', 'label': 'Minimal Anxiety'},
                        {'min': 16, 'max': 30, 'level': 'mild', 'label': 'Mild Anxiety'},
                        {'min': 31, 'max': 45, 'level': 'moderate', 'label': 'Moderate Anxiety'},
                        {'min': 46, 'max': 60, 'level': 'severe', 'label': 'Severe Anxiety'}
                    ],
                    'interpretations': {
                        'cortex': 'Your anxiety primarily originates from the Cortex pathway (thought-based). CBT and cognitive restructuring techniques are most effective.',
                        'amygdala': 'Your anxiety primarily originates from the Amygdala pathway (physical/emotional). Relaxation, grounding, and exposure techniques are most effective.',
                        'mixed': 'Your anxiety involves both Cortex and Amygdala pathways. A combination of cognitive and body-based techniques is recommended.'
                    }
                },
                'is_active': True
            }
        )
        self.stdout.write(f'  Worry Pathway: {"Created" if created else "Updated"}')
        
        self.stdout.write(self.style.SUCCESS('Assessment types initialized successfully!'))
