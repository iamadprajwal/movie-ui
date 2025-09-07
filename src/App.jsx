/**
 * Main App Component
 * 
 * This is the root component of our React application.
 * It sets up routing, authentication, and the overall layout structure.
 * 
 * Key concepts demonstrated:
 * - React Router setup with protected routes
 * - Authentication context integration
 * - Layout components
 * - Route protection
 * - Error boundaries
 */

import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Import layout components
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Import page components
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Movies from './pages/Movies'
import MovieDetail from './pages/MovieDetail'
import Profile from './pages/Profile'
import Watchlist from './pages/Watchlist'
import AdminPanel from './pages/AdminPanel'
import NotFound from './pages/NotFound'

// Import loading component
import LoadingSpinner from './components/ui/LoadingSpinner'
import DebugPanel from './components/ui/DebugPanel'

// =============================================================================
// PROTECTED ROUTE COMPONENT
// =============================================================================

/**
 * ProtectedRoute Component
 * 
 * This component protects routes that require authentication.
 * It redirects unauthenticated users to the login page.
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// =============================================================================
// ADMIN ROUTE COMPONENT
// =============================================================================

/**
 * AdminRoute Component
 * 
 * This component protects routes that require admin privileges.
 * It redirects non-admin users to the home page.
 */
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

// =============================================================================
// PUBLIC ROUTE COMPONENT
// =============================================================================

/**
 * PublicRoute Component
 * 
 * This component handles public routes and redirects authenticated users
 * to the dashboard to avoid showing login/register pages to logged-in users.
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

// =============================================================================
// MAIN APP COMPONENT
// =============================================================================

function App() {
  const { loading } = useAuth()

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dark-900">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 text-white">
      {/* Navigation */}
      <Navbar />
      
      {/* Main Content */}
      <main className="min-h-screen">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<MovieDetail />} />
          
          {/* Authentication Routes */}
          <Route 
            path="/login" 
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } 
          />
          <Route 
            path="/register" 
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } 
          />
          
          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/watchlist" 
            element={
              <ProtectedRoute>
                <Watchlist />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Routes */}
          <Route 
            path="/admin" 
            element={
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            } 
          />
          
          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      
      {/* Footer */}
      <Footer />
      
      {/* Debug Panel (Development Only) */}
      {/* <DebugPanel /> */}
    </div>
  )
}

export default App
