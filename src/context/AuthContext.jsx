/**
 * Authentication Context
 * 
 * This context provides authentication state and methods throughout the application.
 * It manages user login, logout, registration, and token handling.
 * 
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'

// =============================================================================
// CONTEXT CREATION
// =============================================================================

const AuthContext = createContext()

// =============================================================================
// REDUCER FOR AUTH STATE
// =============================================================================

/**
 * Authentication state reducer
 * 
 * This reducer manages the authentication state including:
 * - User information
 * - Loading states
 * - Error states
 * - Authentication status
 */
const authReducer = (state, action) => {
  console.log('Auth Reducer:', action.type, action.payload)
  
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        loading: true,
        error: null
      }
    
    case 'AUTH_SUCCESS':
      return {
        ...state,
        loading: false,
        isAuthenticated: true,
        user: action.payload.user,
        token: action.payload.token,
        error: null
      }
    
    case 'AUTH_FAILURE':
      return {
        ...state,
        loading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: action.payload
      }
    
    case 'LOGOUT':
      console.log('Auth: Processing logout action')
      return {
        ...state,
        loading: false,
        isAuthenticated: false,
        user: null,
        token: null,
        error: null
      }
    
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      }
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    
    default:
      return state
  }
}

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState = {
  isAuthenticated: false,
  user: null,
  token: null,
  loading: true, // Start with loading true to check for existing token
  error: null
}

// =============================================================================
// AUTH PROVIDER COMPONENT
// =============================================================================

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // =============================================================================
  // TOKEN MANAGEMENT
  // =============================================================================

  /**
   * Get token from localStorage
   */
  const getStoredToken = () => {
    try {
      return localStorage.getItem('nepalflix_token')
    } catch (error) {
      console.error('Error getting stored token:', error)
      return null
    }
  }

  /**
   * Store token in localStorage
   */
  const storeToken = (token) => {
    try {
      localStorage.setItem('nepalflix_token', token)
    } catch (error) {
      console.error('Error storing token:', error)
    }
  }

  /**
   * Remove token from localStorage
   */
  const removeStoredToken = () => {
    try {
      localStorage.removeItem('nepalflix_token')
    } catch (error) {
      console.error('Error removing stored token:', error)
    }
  }

  // =============================================================================
  // AUTHENTICATION METHODS
  // =============================================================================

  /**
   * Login user with email/username and password
   */
  const login = async (credentials) => {
    dispatch({ type: 'AUTH_START' })
    
    try {
      const response = await authAPI.login(credentials)
      const { user, token } = response.data.data
      
      // Store token
      storeToken(token)
      
      // Update state
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user, token }
      })
      
      toast.success('Login successful!')
      return { success: true, user }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed'
      dispatch({
        type: 'AUTH_FAILURE',
        payload: errorMessage
      })
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  /**
   * Register new user
   */
  const register = async (userData) => {
    dispatch({ type: 'AUTH_START' })
    
    try {
      const response = await authAPI.register(userData)
      const { user, token } = response.data.data
      
      // Store token
      storeToken(token)
      
      // Update state
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user, token }
      })
      
      toast.success('Registration successful!')
      return { success: true, user }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Registration failed'
      dispatch({
        type: 'AUTH_FAILURE',
        payload: errorMessage
      })
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  /**
   * Logout user
   */
  const logout = async () => {
    try {
      console.log('Starting logout process...')
      
      // Call logout API (optional - for server-side token invalidation)
      await authAPI.logout()
      console.log('Logout API call successful')
    } catch (error) {
      // Ignore logout API errors
      console.log('Logout API error (ignored):', error.message)
    }
    
    // Remove token from storage
    removeStoredToken()
    console.log('Token removed from storage')
    
    // Update state
    dispatch({ type: 'LOGOUT' })
    console.log('Auth state updated')
    
    toast.success('Logged out successfully')
    console.log('Logout completed successfully')
  }

  /**
   * Check if user is authenticated by verifying token
   */
  const checkAuth = async () => {
    const token = getStoredToken()
    
    if (!token) {
      dispatch({ type: 'AUTH_FAILURE', payload: 'No token found' })
      return
    }
    
    dispatch({ type: 'AUTH_START' })
    
    try {
      const response = await authAPI.getCurrentUser()
      const { user } = response.data.data
      
      dispatch({
        type: 'AUTH_SUCCESS',
        payload: { user, token }
      })
    } catch (error) {
      // Token is invalid or expired
      removeStoredToken()
      dispatch({
        type: 'AUTH_FAILURE',
        payload: 'Token expired or invalid'
      })
    }
  }

  /**
   * Update user profile
   */
  const updateProfile = async (profileData) => {
    try {
      const response = await authAPI.updateProfile(profileData)
      const { user } = response.data.data
      
      dispatch({
        type: 'UPDATE_USER',
        payload: user
      })
      
      toast.success('Profile updated successfully!')
      return { success: true, user }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Profile update failed'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  /**
   * Change password
   */
  const changePassword = async (passwordData) => {
    try {
      await authAPI.changePassword(passwordData)
      toast.success('Password changed successfully!')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Password change failed'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }

  /**
   * Clear error state
   */
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  // =============================================================================
  // EFFECTS
  // =============================================================================

  /**
   * Check authentication status on app load
   */
  useEffect(() => {
    checkAuth()
  }, [])

  // =============================================================================
  // CONTEXT VALUE
  // =============================================================================

  const value = {
    // State
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    token: state.token,
    loading: state.loading,
    error: state.error,
    
    // Methods
    login,
    register,
    logout,
    updateProfile,
    changePassword,
    clearError,
    checkAuth
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// =============================================================================
// CUSTOM HOOK
// =============================================================================

/**
 * Custom hook to use authentication context
 * 
 * This hook provides easy access to authentication state and methods.
 * It also includes error handling if the hook is used outside the provider.
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  
  return context
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Higher-order component for protected routes
 * 
 * This HOC can be used to protect routes that require authentication.
 * It redirects unauthenticated users to the login page.
 */
export const withAuth = (WrappedComponent) => {
  return function ProtectedComponent(props) {
    const { isAuthenticated, loading } = useAuth()
    
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner w-8 h-8"></div>
        </div>
      )
    }
    
    if (!isAuthenticated) {
      // Redirect to login (this would typically use navigate from react-router)
      window.location.href = '/login'
      return null
    }
    
    return <WrappedComponent {...props} />
  }
}

/**
 * Higher-order component for admin-only routes
 * 
 * This HOC protects routes that require admin privileges.
 */
export const withAdmin = (WrappedComponent) => {
  return function AdminComponent(props) {
    const { isAuthenticated, user, loading } = useAuth()
    
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="spinner w-8 h-8"></div>
        </div>
      )
    }
    
    if (!isAuthenticated || user?.role !== 'admin') {
      window.location.href = '/'
      return null
    }
    
    return <WrappedComponent {...props} />
  }
}
