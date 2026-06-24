import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './auth'
import { isAdmin } from '@/lib/permissions'
import { AppLayout } from '@/components/layout'
import { LoadingState } from '@/components/shared'

import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import ForgotPasswordPage from '@/pages/ForgotPasswordPage'
import ResetPasswordPage from '@/pages/ResetPasswordPage'
import DashboardPage from '@/pages/DashboardPage'
import DocumentsPage from '@/pages/DocumentsPage'
import DocumentDetailPage from '@/pages/DocumentDetailPage'
import UploadPage from '@/pages/UploadPage'
import FoldersPage from '@/pages/FoldersPage'
import FavoritesPage from '@/pages/FavoritesPage'
import SharedPage from '@/pages/SharedPage'
import TrashPage from '@/pages/TrashPage'
import ActivityPage from '@/pages/ActivityPage'
import UsersPage from '@/pages/admin/UsersPage'
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage'
import ProfilePage from '@/pages/ProfilePage'
import SettingsPage from '@/pages/SettingsPage'
import NotFoundPage from '@/pages/NotFoundPage'

function ProtectedRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState label="Loading your workspace…" />
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

function AdminRoute() {
  const { user } = useAuth()
  if (!isAdmin(user)) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingState />
  if (user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/login', element: <PublicOnly><LoginPage /></PublicOnly> },
  { path: '/register', element: <PublicOnly><RegisterPage /></PublicOnly> },
  { path: '/forgot-password', element: <PublicOnly><ForgotPasswordPage /></PublicOnly> },
  { path: '/reset-password', element: <PublicOnly><ResetPasswordPage /></PublicOnly> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/documents', element: <DocumentsPage /> },
          { path: '/documents/:id', element: <DocumentDetailPage /> },
          { path: '/upload', element: <UploadPage /> },
          { path: '/folders', element: <FoldersPage /> },
          { path: '/favorites', element: <FavoritesPage /> },
          { path: '/shared', element: <SharedPage /> },
          { path: '/trash', element: <TrashPage /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/settings', element: <SettingsPage /> },
          {
            element: <AdminRoute />,
            children: [
              { path: '/activity', element: <ActivityPage /> },
              { path: '/admin/users', element: <UsersPage /> },
              { path: '/admin/settings', element: <AdminSettingsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
