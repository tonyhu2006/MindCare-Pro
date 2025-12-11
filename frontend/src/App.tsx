import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { useAuthStore } from '@/stores/auth'

// Layouts
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'

// Auth Pages
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage'

// Dashboard Pages
import DashboardPage from '@/pages/dashboard/DashboardPage'
import AssessmentsPage from '@/pages/assessments/AssessmentsPage'
import AssessmentDetailPage from '@/pages/assessments/AssessmentDetailPage'
import AssessmentResultsPage from '@/pages/assessments/AssessmentResultsPage'
import TrackingPage from '@/pages/tracking/TrackingPage'
import JournalPage from '@/pages/journal/JournalPage'
import InterventionsPage from '@/pages/interventions/InterventionsPage'
import CrisisPage from '@/pages/crisis/CrisisPage'
import SettingsPage from '@/pages/settings/SettingsPage'
import ProgressPage from '@/pages/progress/ProgressPage'

// Insights Pages
import CognitiveBiasPage from '@/pages/insights/CognitiveBiasPage'
import CBTTrianglePage from '@/pages/insights/CBTTrianglePage'

// Knowledge Base Pages
import KnowledgeBasePage from '@/pages/knowledge/KnowledgeBasePage'
import ArticlePage from '@/pages/knowledge/ArticlePage'

// Nutrition Therapy Page
import NutritionTherapyPage from '@/pages/interventions/NutritionTherapyPage'

// Exercise Therapy Page
import ExerciseTherapyPage from '@/pages/interventions/ExerciseTherapyPage'

// Worry Pathway Assessment Page
import WorryPathwayAssessmentPage from '@/pages/assessments/WorryPathwayAssessmentPage'

// Comprehensive Assessment Wizard
import ComprehensiveAssessmentPage from '@/pages/assessments/ComprehensiveAssessmentPage'

// Personalized Plan Page
import PersonalizedPlanPage from '@/pages/interventions/PersonalizedPlanPage'

// Mind Reprogramming Therapy Page
import MindReprogrammingPage from '@/pages/interventions/MindReprogrammingPage'

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

// Public Route Component (redirect if authenticated)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <>{children}</>
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPasswordPage />
              </PublicRoute>
            }
          />
        </Route>

        {/* Protected Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/assessments" element={<AssessmentsPage />} />
          <Route path="/assessments/comprehensive" element={<ComprehensiveAssessmentPage />} />
          <Route path="/assessments/results" element={<AssessmentResultsPage />} />
          <Route path="/assessments/worry-pathway" element={<WorryPathwayAssessmentPage />} />
          <Route path="/assessments/:type" element={<AssessmentDetailPage />} />
          <Route path="/tracking" element={<TrackingPage />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/interventions" element={<InterventionsPage />} />
          <Route path="/crisis" element={<CrisisPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          
          {/* Insights Routes */}
          <Route path="/insights/cognitive-bias" element={<CognitiveBiasPage />} />
          <Route path="/insights/cbt-triangle" element={<CBTTrianglePage />} />
          
          {/* Knowledge Base Routes */}
          <Route path="/knowledge" element={<KnowledgeBasePage />} />
          <Route path="/knowledge/:articleId" element={<ArticlePage />} />
          
          {/* Nutrition Therapy Route */}
          <Route path="/interventions/nutrition" element={<NutritionTherapyPage />} />
          
          {/* Exercise Therapy Route */}
          <Route path="/interventions/exercise" element={<ExerciseTherapyPage />} />
          
          {/* Personalized Plan Route */}
          <Route path="/interventions/my-plan" element={<PersonalizedPlanPage />} />
          
          {/* Mind Reprogramming Therapy Route */}
          <Route path="/interventions/mind-reprogramming" element={<MindReprogrammingPage />} />
        </Route>

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <Toaster />
    </Router>
  )
}

export default App
