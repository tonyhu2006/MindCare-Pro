# MindCare Pro - Technical Architecture Specification
## Part 2: Tech Stack & System Architecture

**Last Updated**: 2025-11-29

---

## 🏗️ 3. Technical Specification

### 3.1 Tech Stack

#### Frontend (✅ Implemented)
- **Core**: React 18+ (TypeScript 5+)
- **Build Tool**: Vite 5+
- **UI Framework**: TailwindCSS 3+ + shadcn/ui
- **UI Primitives**: Radix UI (Dialog, Popover, Progress, etc.)
- **State Management**: Zustand (global state) + React Query/TanStack Query (server state)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Notifications**: Custom toast system
- **PWA**: Workbox (planned)
- **i18n**: i18next (planned)

#### Backend (✅ Implemented)
- **Core**: Django 4.2+ (Python 3.11+)
- **API**: Django REST Framework with drf-spectacular (OpenAPI/Swagger)
- **Authentication**: JWT (djangorestframework-simplejwt)
- **Database**: PostgreSQL 15+ (production) / SQLite (development)
- **Task Queue**: Celery + Redis (planned)
- **WebSocket**: Django Channels (planned)
- **Cache**: Redis 7+ (planned)
- **CORS**: django-cors-headers

#### Deployment
- **Cloud**: AWS (ECS + RDS + S3) / Azure
- **Self-hosted**: Docker + Kubernetes
- **CDN**: CloudFront / Azure CDN
- **Monitoring**: Prometheus + Grafana

### 3.2 System Architecture

```
Frontend Layer (React SPA)
    ↓ HTTPS
API Gateway / CDN
    ↓
Application Layer (Django Services)
├── Authentication Service (apps/authentication)
├── User Service (apps/users)
├── Assessment Service (apps/assessments)
├── Intervention Service (apps/interventions)
├── Tracking Service (apps/tracking)
├── Notification Service (apps/notifications)
├── Collaboration Service (apps/collaboration)
├── Content Service (apps/content)
├── Crisis Service (apps/crisis)
├── Journal Service (apps/journal)
├── Analytics Service (apps/analytics)
└── Tenant Service (apps/tenants)
    ↓
Data Layer
├── PostgreSQL / SQLite (Primary Database)
├── Redis (Cache - planned)
└── S3/Blob (File Storage - planned)
    ↓
Integration Layer (Planned)
├── Wearable Device APIs
├── EHR Systems (HL7 FHIR)
├── Payment Gateway
└── Notification Services (FCM, Email, SMS)
```

### 3.3 Frontend Component Architecture

#### UI Components (shadcn/ui + Radix)
```
components/ui/
├── button.tsx          # Button variants
├── card.tsx            # Card containers
├── dialog.tsx          # Modal dialogs
├── popover.tsx         # Popover menus
├── progress.tsx        # Progress bars
├── badge.tsx           # Status badges
├── input.tsx           # Form inputs
├── label.tsx           # Form labels
├── textarea.tsx        # Text areas
├── tabs.tsx            # Tab navigation
├── toast.tsx           # Toast notifications
└── toaster.tsx         # Toast container
```

#### Accessibility Components
```
components/accessibility/
├── SkipLink.tsx        # Skip to main content
├── VisuallyHidden.tsx  # Screen reader only text
├── FocusTrap.tsx       # Focus management
└── index.ts            # Exports
```

#### Data Layer (Static Configurations)
```
data/
├── cognitiveBiases.ts              # 12+ cognitive distortion definitions
├── cbtScenarios.ts                 # CBT exercise scenarios
├── exerciseTherapy.ts              # Exercise program definitions
├── nutritionTherapy.ts             # Nutrition recommendations
├── knowledgeBase.ts                # Educational articles
├── worryPathwayAssessment.ts       # Worry pathway questions & scoring
├── standardAssessmentTreatments.ts # Treatment protocol library
└── personalizedInterventionPlan.ts # Plan generation algorithms
```

### 3.4 Backend Django Apps

```
apps/
├── analytics/          # Usage analytics and reporting
├── assessments/        # Assessment tools and scoring
│   ├── models.py       # AssessmentType, AssessmentRecord, ComprehensiveAssessmentSession
│   ├── views.py        # Assessment submission, history, trends
│   ├── serializers.py  # API serialization
│   └── urls.py         # URL routing
├── authentication/     # JWT authentication
├── collaboration/      # Multi-role collaboration
├── content/            # Knowledge base content
├── core/               # Core utilities and base classes
├── crisis/             # Crisis intervention
├── interventions/      # Treatment interventions
├── journal/            # Emotion journal with encryption
├── notifications/      # Notification system
├── tenants/            # White-label multi-tenancy
├── tracking/           # Symptom tracking
└── users/              # User management and profiles
```

### 3.5 API Design

#### RESTful API Endpoints (Implemented)
```
# Authentication
POST   /api/auth/register/
POST   /api/auth/login/
POST   /api/auth/logout/
POST   /api/auth/token/refresh/
GET    /api/users/me/

# Assessments
GET    /api/assessments/types/
GET    /api/assessments/types/{code}/
POST   /api/assessments/{type}/submit/
GET    /api/assessments/history/
GET    /api/assessments/trends/
GET    /api/assessments/comprehensive-sessions/
GET    /api/assessments/comprehensive-sessions/{id}/
POST   /api/assessments/comprehensive-sessions/
POST   /api/assessments/worry-pathway/submit/

# Tracking
POST   /api/tracking/mood/
GET    /api/tracking/history/

# Journal
GET    /api/journal/entries/
POST   /api/journal/entries/
GET    /api/journal/entries/{id}/

# Crisis
POST   /api/crisis/alert/
GET    /api/crisis/resources/

# Notifications
GET    /api/notifications/
```

#### API Response Format
```json
{
  "success": true,
  "data": {},
  "meta": {
    "timestamp": "2025-11-29T14:00:00Z",
    "request_id": "uuid"
  }
}
```
