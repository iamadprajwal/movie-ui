/**
 * Debug Panel Component
 * 
 * A temporary debugging component to help identify issues with authentication
 * and button functionality.
 */

import React from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const DebugPanel = () => {
  const { isAuthenticated, user, token, loading, error, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const handleTestLogout = async () => {
    console.log('Debug: Testing logout functionality')
    try {
      await logout()
      console.log('Debug: Logout successful')
    } catch (error) {
      console.error('Debug: Logout failed:', error)
    }
  }

  const handleTestThemeToggle = () => {
    console.log('Debug: Testing theme toggle')
    toggleTheme()
  }

  if (!import.meta.env.DEV) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 bg-dark-800 border border-dark-600 rounded-lg p-4 text-xs max-w-xs z-50">
      <h3 className="text-white font-bold mb-2">Debug Panel</h3>
      
      <div className="space-y-2 text-gray-300">
        <div>
          <strong>Auth State:</strong>
          <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
          <div>Loading: {loading ? 'Loading...' : 'Done'}</div>
          <div>User: {user?.username || 'None'}</div>
          <div>Token: {token ? 'Present' : 'None'}</div>
          <div>Error: {error || 'None'}</div>
        </div>
        
        <div>
          <strong>Theme:</strong> {theme}
        </div>
        
        <div className="space-y-1">
          <button
            onClick={handleTestLogout}
            className="w-full px-2 py-1 bg-red-600 text-white rounded text-xs"
            disabled={!isAuthenticated}
          >
            Test Logout
          </button>
          
          <button
            onClick={handleTestThemeToggle}
            className="w-full px-2 py-1 bg-blue-600 text-white rounded text-xs"
          >
            Test Theme Toggle
          </button>
        </div>
      </div>
    </div>
  )
}

export default DebugPanel
