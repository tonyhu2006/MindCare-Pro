# MindCare Pro - Enterprise Mental Health Platform

> An evidence-based mental health management platform helping anxiety and depression patients return to normal life

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/)
[![React](https://img.shields.io/badge/react-18+-blue.svg)](https://reactjs.org/)
[![HIPAA](https://img.shields.io/badge/HIPAA-Compliant-green.svg)]()
[![GDPR](https://img.shields.io/badge/GDPR-Compliant-green.svg)]()

## 🌟 Core Features

### Assessment Tools
- ✅ **Standard Scales**: GAD-7 (Anxiety), PHQ-9 (Depression), PSS-10 (Stress)
- ✅ **Comprehensive Assessment Wizard**: Multi-step guided assessment combining GAD-7, PHQ-9, PSS-10 with personalized treatment recommendations
- ✅ **Worry Pathway Assessment**: Neuroscience-based worry type analysis (Cortex vs Amygdala pathways) with targeted interventions
- ✅ **Dynamic Treatment Protocols**: Auto-generated personalized treatment plans based on assessment results
- ✅ **Assessment History & Trends**: Track progress over time with visual trend analysis
- ✅ **Symptom Tracking**: Daily mood, sleep quality, physical symptoms

### Cognitive Insights
- ✅ **Cognitive Bias Education**: Interactive learning about 12+ cognitive distortions with examples and exercises
- ✅ **CBT Triangle Tool**: Interactive thought-emotion-behavior analysis with guided exercises
- ✅ **Knowledge Base**: Comprehensive mental health education articles and resources

### Intervention Programs
- ✅ **Personalized 4-Week Plans**: AI-generated programs based on assessment results
- ✅ **Cognitive Behavioral Therapy (CBT)**: Thought records, cognitive restructuring
- ✅ **Mindfulness & Relaxation**: Breathing exercises, meditation, grounding techniques
- ✅ **Nutrition Therapy**: Evidence-based dietary recommendations for mental health
- ✅ **Exercise Therapy**: Physical activity programs with mental health benefits
- ✅ **Mind Reprogramming Therapy**: Based on Mel Robbins' research
  - RAS (Reticular Activating System) awareness and reprogramming
  - 5 Second Rule interactive countdown timer
  - Inner Critic identification and reframing
  - High 5 Habit with streak tracking
  - Visualization exercises (Future Self, Safe Place, Success Rehearsal)
  - 21-Day Challenge program
- ✅ **Emotion Journal**: Encrypted daily journaling with mood tracking
- ✅ **Activity Timer**: Built-in timer for guided exercises with progress tracking

### Progress Tracking
- ✅ **Interactive Data Visualization**: Charts and graphs showing symptom trends
- ✅ **Recovery Milestones**: Achievement system with progress indicators
- ✅ **Session History**: Detailed records of all assessments and interventions
- ✅ **Professional Reports**: Exportable summaries for healthcare providers

### Crisis Support
- ✅ **Risk Assessment**: Automatic detection of crisis indicators
- ✅ **Crisis Resources**: Quick access to emergency contacts and hotlines
- 🔲 **Safety Planning**: Personalized crisis intervention plans (Planned)

### Notification System
- ✅ **Notification Center**: UI with read/unread status
- 🔲 **Assessment Reminders**: Smart notifications for regular check-ins (Planned)
- 🔲 **Progress Updates**: Weekly summaries and achievement notifications (Planned)
- 🔲 **Push Notifications**: FCM/Email/SMS notifications (Planned)

### Multi-role Collaboration (🔲 Planned)
- 🔲 **Family Access**: View authorized data, receive crisis notifications
- 🔲 **Counselor Tools**: View complete data, add notes, create plans
- 🔲 **Doctor Integration**: Medical-level data access, EHR integration

### Enterprise Features
| Feature | Status |
|---------|--------|
| HIPAA/GDPR Compliant | ⚠️ Partial (audit logging planned) |
| End-to-end Encryption | ⚠️ Partial (journal only) |
| Complete Audit Logging | 🔲 Planned |
| White-label Support | ✅ Implemented |
| Multi-language (i18n) | 🔲 Planned |
| PWA Offline Support | 🔲 Planned |
| WCAG 2.1 AAA Accessibility | ⚠️ Partial (basic components) |
| Multi-factor Authentication | 🔲 Planned |

## 🏗️ Tech Stack

### Backend
- **Framework**: Django 4.2+ (Python 3.11+)
- **API**: Django REST Framework with OpenAPI/Swagger documentation
- **Database**: PostgreSQL 15+ / SQLite (development)
- **Cache**: Redis 7+ (Planned)
- **Task Queue**: Celery (Planned)
- **WebSocket**: Django Channels (Planned)

### Frontend
- **Framework**: React 18+ (TypeScript)
- **UI Components**: TailwindCSS + shadcn/ui + Radix UI primitives
- **State Management**: Zustand + React Query (TanStack Query)
- **Routing**: React Router v6
- **Charts**: Recharts
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation
- **PWA**: Workbox (Planned)

### Deployment
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes (optional)
- **Cloud Platforms**: AWS / Azure / Self-hosted
- **Monitoring**: Prometheus + Grafana

## 📁 Project Structure

```
mental-health-platform/
├── docs/                           # Specification documents
│   ├── 01_SPECIFICATION_OVERVIEW.md
│   ├── 02_TECHNICAL_ARCHITECTURE.md
│   ├── 03_DATA_SECURITY_COMPLIANCE.md
│   ├── 04_QUALITY_DEPLOYMENT.md
│   └── 05_UX_ACCESSIBILITY.md
├── backend/                        # Django backend
│   ├── apps/                       # Django applications
│   │   ├── analytics/              # Usage analytics
│   │   ├── assessments/            # Assessment tools (GAD-7, PHQ-9, PSS-10, Worry Pathway)
│   │   ├── authentication/         # JWT authentication
│   │   ├── collaboration/          # Multi-role collaboration
│   │   ├── content/                # Knowledge base content
│   │   ├── core/                   # Core utilities
│   │   ├── crisis/                 # Crisis intervention
│   │   ├── interventions/          # Treatment interventions
│   │   ├── journal/                # Emotion journal
│   │   ├── notifications/          # Notification system
│   │   ├── tenants/                # White-label support
│   │   ├── tracking/               # Symptom tracking
│   │   └── users/                  # User management
│   ├── config/                     # Django configuration
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/                       # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── accessibility/      # WCAG accessibility components
│   │   │   └── ui/                 # shadcn/ui components
│   │   ├── data/                   # Static data & configurations
│   │   │   ├── cognitiveBiases.ts  # Cognitive bias definitions
│   │   │   ├── cbtScenarios.ts     # CBT exercise scenarios
│   │   │   ├── exerciseTherapy.ts  # Exercise programs
│   │   │   ├── nutritionTherapy.ts # Nutrition recommendations
│   │   │   ├── knowledgeBase.ts    # Educational articles
│   │   │   ├── worryPathwayAssessment.ts  # Worry pathway questions
│   │   │   ├── standardAssessmentTreatments.ts  # Treatment protocols
│   │   │   └── personalizedInterventionPlan.ts  # Plan generation
│   │   ├── pages/
│   │   │   ├── assessments/        # Assessment pages
│   │   │   ├── auth/               # Authentication pages
│   │   │   ├── crisis/             # Crisis support
│   │   │   ├── dashboard/          # Main dashboard
│   │   │   ├── insights/           # Cognitive insights (CBT, biases)
│   │   │   ├── interventions/      # Treatment interventions
│   │   │   ├── journal/            # Emotion journal
│   │   │   ├── knowledge/          # Knowledge base
│   │   │   ├── progress/           # Progress tracking
│   │   │   ├── settings/           # User settings
│   │   │   └── tracking/           # Symptom tracking
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── layouts/                # Page layouts
│   │   ├── lib/                    # Utilities
│   │   └── stores/                 # Zustand stores
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── infrastructure/                 # Infrastructure code
│   ├── docker/
│   ├── kubernetes/
│   └── terraform/
└── docker-compose.yml
```

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+ (or SQLite for development)
- Redis 7+ (optional for development)
- Docker (optional)

### Using Docker Compose (Recommended)

```bash
# Clone repository
git clone https://github.com/your-org/mindcare-pro.git
cd mindcare-pro

# Copy environment variables
cp .env.example .env
# Edit .env file to set required configurations

# Start all services
docker-compose up -d

# Run database migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# Admin Panel: http://localhost:8000/admin
```

### Local Development

#### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start development server
python manage.py runserver
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📚 Documentation

- [Full Specification Documents](docs/)
- [API Documentation](http://localhost:8000/api/docs/)
- [User Guide](docs/user-guide/)
- [Developer Guide](docs/developer-guide/)
- [Deployment Guide](docs/deployment/)

## 🧪 Testing

### Backend Tests
```bash
cd backend

# Run all tests
python manage.py test

# Run specific tests
python manage.py test apps.assessments.tests

# Code coverage
coverage run --source='.' manage.py test
coverage report
coverage html  # Generate HTML report
```

### Frontend Tests
```bash
cd frontend

# Unit tests
npm test

# E2E tests
npm run test:e2e

# Code coverage
npm run test:coverage
```

## 🔒 Security

| Feature | Status |
|---------|--------|
| HIPAA Compliant | ⚠️ Partial (audit logging planned) |
| GDPR Compliant | ⚠️ Partial (data export planned) |
| Transport Encryption (TLS) | ✅ Implemented |
| At-rest Encryption | ⚠️ Partial |
| End-to-end Encryption (Journal) | ✅ Implemented |
| Complete Audit Logging | 🔲 Planned |
| Multi-factor Authentication | 🔲 Planned |
| Automated Security Scanning | 🔲 Planned |

## 🌍 Internationalization (🔲 Planned)

Planned Languages:
- 🇺🇸 English (Current - Primary)
- 🇨🇳 中文 (Chinese) - Planned
- 🇪🇸 Español (Spanish) - Planned
- 🇫🇷 Français (French) - Planned
- 🇩🇪 Deutsch (German) - Planned
- 🇯🇵 日本語 (Japanese) - Planned
- 🇰🇷 한국어 (Korean) - Planned

## ♿ Accessibility

| Feature | Status |
|---------|--------|
| WCAG 2.1 AAA Level Compliance | ⚠️ Partial |
| Full Keyboard Navigation | ✅ Implemented |
| Screen Reader Support | ⚠️ Basic |
| High Contrast Mode | 🔲 Planned |
| Adjustable Font Sizes | 🔲 Planned |
| Animation Control Options | 🔲 Planned |
| Skip Links for Navigation | ✅ Implemented |
| ARIA Labels and Landmarks | ✅ Implemented |

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details

## ⚠️ Disclaimer

**Important Notice**: This platform is a mental health support tool and cannot replace professional medical diagnosis and treatment.

If you are having suicidal thoughts or are in crisis, please immediately:
- Call emergency services (US: 988, UK: 999 or 112, International: local emergency number)
- Go to the nearest emergency room
- Contact your mental health professional

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📞 Contact

- **Website**: https://mindcare.pro
- **Email**: support@mindcare.pro
- **Documentation**: https://docs.mindcare.pro
- **Issue Tracker**: https://github.com/your-org/mindcare-pro/issues

## 🙏 Acknowledgments

This project is developed based on evidence-based psychology research and clinical best practices.

Special thanks to:
- Psychology expert advisory team
- Open source community contributors
- All beta testers for their valuable feedback

---

**Caring for every mind with heart** ❤️
