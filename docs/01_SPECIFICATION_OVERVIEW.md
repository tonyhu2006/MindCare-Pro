# MindCare Pro - Enterprise Mental Health Platform Specification
## Part 1: Project Overview & Functional Requirements

**Project Code**: MindCare Pro  
**Scale Track**: Enterprise Method  
**Version**: 1.1.0  
**Last Updated**: 2025-11-29  
**Status**: 🔒 Locked - All implementations must strictly follow this specification

---

## 🎯 1. Project Overview

### 1.1 Core Objective
Create an **enterprise-grade, medical-level data management** mental health platform to help anxiety and depression patients return to normal life through evidence-based methods.

### 1.2 First Principles: Generalization & Extensibility
**Software generalization and extensibility is the highest principle**

- ✅ **Pluggable Treatment Methods**: Support CBT, DBT, ACT and other treatment modalities
- ✅ **Extensible Disease Domains**: Expand from anxiety/depression to PTSD, addiction, etc.
- ⚠️ **Multi-role System**: Patient role implemented; family, counselor, doctor, administrator roles (Planned)
- ✅ **White-label Architecture**: Support brand customization for different healthcare institutions
- 🔲 **Internationalization Design**: Multi-language, multi-culture, multi-timezone support (Planned)
- 🔲 **Open Integration**: Integrate with wearable devices, EHR systems (Planned)
- 🔲 **Offline-first**: PWA architecture, core functions available offline (Planned)
- ⚠️ **Accessibility-first**: Basic WCAG components implemented; full AAA audit (Planned)

---

## 📋 2. Functional Requirements

### 2.1 Assessment Tools Module (✅ Implemented)

#### Standard Scales
- **GAD-7**: Generalized Anxiety Disorder 7-item scale
- **PHQ-9**: Patient Health Questionnaire 9-item depression scale
- **PSS-10**: Perceived Stress Scale 10-item version
- **Symptom Tracking**: Daily mood, sleep quality, physical symptoms

#### Advanced Assessments
- **Comprehensive Assessment Wizard**: Multi-step guided assessment combining GAD-7, PHQ-9, PSS-10 with automatic treatment protocol generation
- **Worry Pathway Assessment**: Neuroscience-based worry type analysis distinguishing Cortex (cognitive) vs Amygdala (emotional) worry patterns with targeted interventions
- **Dynamic Treatment Protocols**: Auto-generated personalized treatment plans based on severity levels and primary concerns

#### Assessment Features
- **Assessment History**: Complete record of all past assessments with timestamps
- **Trend Analysis**: Visual charts showing symptom progression over time
- **Session Grouping**: Intelligent grouping of comprehensive vs individual assessments
- **Configurable Engine**: Support for dynamically adding new assessment scales

### 2.2 Cognitive Insights Module (✅ Implemented)

#### Cognitive Bias Education
- **12+ Cognitive Distortions**: Interactive learning about common thinking errors
- **Real-world Examples**: Relatable scenarios for each bias type
- **Self-assessment Exercises**: Identify personal cognitive patterns
- **Reframing Techniques**: Learn to challenge and restructure thoughts

#### CBT Triangle Tool
- **Thought-Emotion-Behavior Analysis**: Interactive visualization of CBT model
- **Guided Exercises**: Step-by-step cognitive restructuring practice
- **Scenario Library**: Pre-built scenarios for common situations
- **Personal Records**: Save and review past exercises

#### Knowledge Base
- **Educational Articles**: Comprehensive mental health information
- **Category Organization**: Anxiety, depression, stress, coping strategies
- **Search Functionality**: Find relevant content quickly
- **Reading Progress**: Track completed articles

### 2.3 Intervention Programs Module (✅ Implemented)

#### Personalized 4-Week Plans
- **AI-generated Programs**: Based on comprehensive assessment results
- **Daily Activity Schedules**: Structured intervention activities
- **Weekly Goals**: Progressive milestones
- **Progress Tracking**: Completion rates and streaks

#### Cognitive Behavioral Therapy (CBT)
- **Cognitive Restructuring**: Challenge anxious thought patterns
- **Behavioral Activation**: Overcome avoidance behaviors
- **Thought Records**: Document and analyze thinking patterns
- **Exposure Exercises**: Gradual desensitization techniques

#### Mindfulness & Relaxation
- **Diaphragmatic Breathing**: Guided breathing exercises with timer
- **Progressive Muscle Relaxation**: Step-by-step tension release
- **Guided Meditation**: Audio-guided mindfulness sessions
- **Grounding Techniques**: 5-4-3-2-1 sensory exercises

#### Nutrition Therapy
- **Evidence-based Recommendations**: Omega-3, probiotics, anti-inflammatory foods
- **Meal Planning**: Mental health-focused dietary guidance
- **Supplement Information**: Research-backed nutritional support
- **Food-Mood Connection**: Education on gut-brain axis

#### Exercise Therapy
- **Aerobic Programs**: Walking, jogging, cycling routines
- **Yoga & Stretching**: Flexibility and relaxation exercises
- **Strength Training**: Resistance exercise programs
- **Activity Timer**: Built-in timer for guided workouts

#### Mind Reprogramming Therapy (✅ NEW)
- **RAS Awareness**: Education on Reticular Activating System and brain filtering
- **Inner Critic Identification**: Recognize and reframe 6 negative self-talk patterns
- **5 Second Rule**: Interactive countdown timer to break through hesitation
- **RAS Reprogramming**: Evidence collection journal to train positive focus
- **High 5 Habit**: Daily mirror ritual with affirmations and streak tracking
- **Visualization Practice**: Guided mental imagery exercises (Future Self, Safe Place, Success Rehearsal)
- **21-Day Challenge**: Progressive daily tasks to rewire neural pathways

#### Emotion Journal
- **Daily Entries**: Structured mood logging
- **Free Writing**: Open-ended journaling
- **Mood Tracking**: Visual mood patterns
- **End-to-end Encryption**: Secure private entries

### 2.4 Progress Tracking Module (✅ Implemented)
- ✅ **Interactive Dashboards**: Charts and graphs showing symptom trends
- ✅ **Recovery Milestones**: Achievement system with progress indicators
- ✅ **Session History**: Detailed records of all assessments and interventions
- 🔲 **Professional Reports**: Exportable summaries for healthcare providers (Planned - UI exists, export not implemented)

### 2.5 Crisis Support Module (✅ Implemented)
- ✅ **Risk Assessment**: Automatic detection of crisis indicators (PHQ-9 Q9)
- ✅ **Crisis Resources**: Quick access to emergency contacts and hotlines
- 🔲 **Safety Planning**: Personalized crisis intervention plans (Planned)
- ✅ **Immediate Help**: One-click access to emergency services

### 2.6 Notification System (⚠️ Partially Implemented)
- 🔲 **Assessment Reminders**: Smart notifications for regular check-ins (Planned - backend not connected)
- 🔲 **Progress Updates**: Weekly summaries and achievement notifications (Planned)
- 🔲 **Resource Recommendations**: Personalized content suggestions (Planned)
- ✅ **Notification Center**: Centralized notification management with read/unread status (UI implemented with sample data)

### 2.7 Multi-role Collaboration (🔲 Planned)
- ✅ **Patient**: Complete self-help tools
- 🔲 **Family**: View authorized data, receive crisis notifications (Planned)
- 🔲 **Counselor**: View complete data, add notes, create plans (Planned)
- 🔲 **Doctor**: Medical-level data access, EHR integration (Planned)
- 🔲 **Administrator**: User management, content management, system configuration (Planned)

### 2.8 Security & Compliance (⚠️ Partially Implemented)
- ✅ **JWT Authentication**: Token-based authentication
- 🔲 **Multi-factor Authentication (MFA)**: TOTP-based MFA (Planned)
- 🔲 **Complete Audit Logging**: HIPAA-compliant activity tracking (Planned)
- 🔲 **GDPR Data Export**: User data portability (Planned)
- ⚠️ **Data Encryption**: Basic encryption; E2E for journal (Partial)

---

## 📱 3. Page Structure

### Authentication
- `/login` - User login
- `/register` - New user registration
- `/forgot-password` - Password recovery

### Dashboard
- `/dashboard` - Main dashboard with overview

### Assessments
- `/assessments` - Assessment hub with all available tools
- `/assessments/comprehensive` - Comprehensive assessment wizard
- `/assessments/worry-pathway` - Worry pathway assessment
- `/assessments/results` - Assessment history and results
- `/assessments/:type` - Individual assessment (GAD-7, PHQ-9, PSS-10)

### Insights
- `/insights/cognitive-bias` - Cognitive bias education
- `/insights/cbt-triangle` - CBT triangle interactive tool

### Knowledge
- `/knowledge` - Knowledge base articles
- `/knowledge/:articleId` - Individual article view

### Interventions
- `/interventions` - Intervention programs hub
- `/interventions/my-plan` - Personalized 4-week plan
- `/interventions/nutrition` - Nutrition therapy
- `/interventions/exercise` - Exercise therapy
- `/interventions/mind-reprogramming` - Mind Reprogramming Therapy (RAS, 5 Second Rule)

### Other
- `/tracking` - Symptom tracking
- `/journal` - Emotion journal
- `/progress` - Progress dashboard
- `/crisis` - Crisis support resources
- `/settings` - User settings

---

**This document is the Single Source of Truth for all development**
