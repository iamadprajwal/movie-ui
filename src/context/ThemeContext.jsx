/**
 * Theme Context
 * 
 * This context manages the application's theme (light/dark mode).
 * It provides theme switching functionality and persists the user's preference.
 * 
 */

import React, { createContext, useContext, useState, useEffect } from 'react'

// =============================================================================
// CONTEXT CREATION
// =============================================================================

const ThemeContext = createContext()

// =============================================================================
// THEME PROVIDER COMPONENT
// =============================================================================

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark') // Default to dark theme
  const [systemTheme, setSystemTheme] = useState('dark')

  // =============================================================================
  // THEME DETECTION AND PERSISTENCE
  // =============================================================================

  /**
   * Get stored theme preference from localStorage
   */
  const getStoredTheme = () => {
    try {
      return localStorage.getItem('nepalflix_theme') || 'dark'
    } catch (error) {
      console.error('Error getting stored theme:', error)
      return 'dark'
    }
  }

  /**
   * Store theme preference in localStorage
   */
  const storeTheme = (theme) => {
    try {
      localStorage.setItem('nepalflix_theme', theme)
    } catch (error) {
      console.error('Error storing theme:', error)
    }
  }

  /**
   * Detect system theme preference
   */
  const detectSystemTheme = () => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark'
    }
    return 'light'
  }

  /**
   * Apply theme to document
   */
  const applyTheme = (newTheme) => {
    const root = document.documentElement
    
    // Remove existing theme classes
    root.classList.remove('light', 'dark')
    
    // Add new theme class
    root.classList.add(newTheme)
    
    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]')
    if (metaThemeColor) {
      metaThemeColor.content = newTheme === 'dark' ? '#0f172a' : '#ffffff'
    }
  }

  // =============================================================================
  // THEME METHODS
  // =============================================================================

  /**
   * Set theme and persist it
   */
  const setThemeAndPersist = (newTheme) => {
    setTheme(newTheme)
    storeTheme(newTheme)
    applyTheme(newTheme)
  }

  /**
   * Toggle between light and dark themes
   */
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setThemeAndPersist(newTheme)
  }

  /**
   * Set theme to system preference
   */
  const setToSystemTheme = () => {
    const systemPref = detectSystemTheme()
    setSystemTheme(systemPref)
    setThemeAndPersist(systemPref)
  }

  /**
   * Get the effective theme (considers system preference if theme is 'system')
   */
  const getEffectiveTheme = () => {
    return theme === 'system' ? systemTheme : theme
  }

  // =============================================================================
  // EFFECTS
  // =============================================================================

  /**
   * Initialize theme on mount
   */
  useEffect(() => {
    // Get stored theme or default to dark
    const storedTheme = getStoredTheme()
    setTheme(storedTheme)
    
    // Detect system theme
    const systemPref = detectSystemTheme()
    setSystemTheme(systemPref)
    
    // Apply initial theme
    applyTheme(storedTheme === 'system' ? systemPref : storedTheme)
  }, [])

  /**
   * Listen for system theme changes
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleSystemThemeChange = (e) => {
      const newSystemTheme = e.matches ? 'dark' : 'light'
      setSystemTheme(newSystemTheme)
      
      // If current theme is 'system', update the effective theme
      if (theme === 'system') {
        applyTheme(newSystemTheme)
      }
    }
    
    // Add listener
    mediaQuery.addEventListener('change', handleSystemThemeChange)
    
    // Cleanup
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }, [theme])

  /**
   * Apply theme when it changes
   */
  useEffect(() => {
    const effectiveTheme = getEffectiveTheme()
    applyTheme(effectiveTheme)
  }, [theme, systemTheme])

  // =============================================================================
  // CONTEXT VALUE
  // =============================================================================

  const value = {
    // State
    theme,
    systemTheme,
    effectiveTheme: getEffectiveTheme(),
    
    // Methods
    setTheme: setThemeAndPersist,
    toggleTheme,
    setToSystemTheme,
    getEffectiveTheme
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

// =============================================================================
// CUSTOM HOOK
// =============================================================================

/**
 * Custom hook to use theme context
 */
export const useTheme = () => {
  const context = useContext(ThemeContext)
  
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  
  return context
}

// =============================================================================
// THEME UTILITIES
// =============================================================================

/**
 * Get theme-aware CSS classes
 * 
 * This utility function helps create theme-aware CSS classes
 * based on the current theme.
 */
export const getThemeClasses = (lightClasses, darkClasses, currentTheme) => {
  return currentTheme === 'dark' ? darkClasses : lightClasses
}

/**
 * Theme-aware color palette
 * 
 * This object provides theme-aware colors that can be used
 * throughout the application.
 */
export const themeColors = {
  light: {
    primary: '#ef4444',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textMuted: '#64748b',
    border: '#e2e8f0'
  },
  dark: {
    primary: '#ef4444',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f8fafc',
    textMuted: '#94a3b8',
    border: '#334155'
  }
}
