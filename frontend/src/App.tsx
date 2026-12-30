import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './app/AuthContext';
import { ThemeProvider } from './app/ThemeContext';
import { AppShell } from './components/layout/AppShell';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AcademyPage } from './pages/AcademyPage';
import { AdminPage } from './pages/AdminPage';
import { AssistantPage } from './pages/AssistantPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { CourseDetailPage } from './pages/CourseDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiagramsPage } from './pages/DiagramsPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { LandingPage } from './pages/LandingPage';
import { LessonViewerPage } from './pages/LessonViewerPage';
import { LoginPage } from './pages/LoginPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { SalesforceIntegrationPage } from './pages/SalesforceIntegrationPage';
import { StatusPage } from './pages/StatusPage';

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/academy" element={<AcademyPage />} />
        <Route path="/academy/courses/:slug" element={<CourseDetailPage />} />
        <Route path="/academy/lessons/:slug" element={<LessonViewerPage />} />
        <Route path="/diagrams" element={<DiagramsPage />} />
        <Route path="/simulations" element={<DiagramsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/challenges" element={<ChallengesPage />} />
        <Route path="/interviews" element={<InterviewsPage />} />
        <Route
          path="/integrations/salesforce"
          element={<SalesforceIntegrationPage />}
        />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/roadmap" element={<RoadmapPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="ADMIN">
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
