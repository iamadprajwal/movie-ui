/**
 * API Service
 * 
 * This file contains all API service functions for communicating with the backend.
 * It uses Axios for HTTP requests and includes authentication, error handling,
 * and request/response interceptors.
 * 
 * Key concepts demonstrated:
 * - Axios configuration and interceptors
 * - JWT token management
 * - Error handling and response transformation
 * - API endpoint organization
 * - Request/response logging
 */

import axios from 'axios'
import toast from 'react-hot-toast'

// =============================================================================
// AXIOS CONFIGURATION
// =============================================================================

/**
 * Create axios instance with base configuration
 */
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// =============================================================================
// REQUEST INTERCEPTOR
// =============================================================================

/**
 * Request interceptor to add authentication token
 * 
 * This interceptor automatically adds the JWT token to all requests
 * that require authentication.
 */
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('nepalflix_token')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
    }
    
    return config
  },
  (error) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// =============================================================================
// RESPONSE INTERCEPTOR
// =============================================================================

/**
 * Response interceptor to handle common errors
 * 
 * This interceptor handles common HTTP errors and provides
 * user-friendly error messages.
 */
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data)
    }
    
    return response
  },
  (error) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error(`API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, error.response?.data)
    }
    
    // Handle different error scenarios
    if (error.response) {
      const { status, data } = error.response
      
      switch (status) {
        case 401:
          // Unauthorized - token expired or invalid
          localStorage.removeItem('nepalflix_token')
          window.location.href = '/login'
          break
          
        case 403:
          // Forbidden - insufficient permissions
          toast.error('You do not have permission to perform this action')
          break
          
        case 404:
          // Not found
          toast.error('Resource not found')
          break
          
        case 422:
          // Validation error
          if (data.errors && Array.isArray(data.errors)) {
            data.errors.forEach(err => {
              toast.error(err.message)
            })
          } else {
            toast.error(data.message || 'Validation failed')
          }
          break
          
        case 429:
          // Rate limit exceeded
          toast.error('Too many requests. Please try again later.')
          break
          
        case 500:
          // Server error
          toast.error('Server error. Please try again later.')
          break
          
        default:
          // Other errors
          toast.error(data.message || 'An error occurred')
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.')
    } else {
      // Other errors
      toast.error('An unexpected error occurred')
    }
    
    return Promise.reject(error)
  }
)

// =============================================================================
// AUTHENTICATION API
// =============================================================================

export const authAPI = {
  /**
   * Login user
   */
  login: (credentials) => api.post('/auth/login', credentials),
  
  /**
   * Register user
   */
  register: (userData) => api.post('/auth/register', userData),
  
  /**
   * Get current user
   */
  getCurrentUser: () => api.get('/auth/me'),
  
  /**
   * Refresh token
   */
  refreshToken: () => api.post('/auth/refresh'),
  
  /**
   * Logout user
   */
  logout: () => {
    console.log('API: Calling logout endpoint')
    return api.post('/auth/logout')
  },
  
  /**
   * Forgot password
   */
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  
  /**
   * Reset password
   */
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
}

// =============================================================================
// MOVIES API
// =============================================================================

export const moviesAPI = {
  /**
   * Get all movies with pagination and filtering
   */
  getMovies: (params = {}) => {
    const queryParams = new URLSearchParams()
    
    // Add pagination params
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
    
    // Add filter params
    if (params.genre) queryParams.append('genre', params.genre)
    if (params.year) queryParams.append('year', params.year)
    if (params.rating) queryParams.append('rating', params.rating)
    if (params.search) queryParams.append('search', params.search)
    if (params.featured) queryParams.append('featured', params.featured)
    if (params.trending) queryParams.append('trending', params.trending)
    if (params.newRelease) queryParams.append('newRelease', params.newRelease)
    
    return api.get(`/movies?${queryParams.toString()}`)
  },
  
  /**
   * Get single movie by ID
   */
  getMovie: (id) => api.get(`/movies/${id}`),
  
  /**
   * Get featured movies
   */
  getFeaturedMovies: (limit = 5) => api.get(`/movies/featured?limit=${limit}`),
  
  /**
   * Get trending movies
   */
  getTrendingMovies: (limit = 10) => api.get(`/movies/trending?limit=${limit}`),
  
  /**
   * Get new release movies
   */
  getNewReleaseMovies: (limit = 10) => api.get(`/movies/new-releases?limit=${limit}`),
  
  /**
   * Search movies
   */
  searchMovies: (query, limit = 20) => api.get(`/movies/search?q=${encodeURIComponent(query)}&limit=${limit}`),
  
  /**
   * Get all genres
   */
  getGenres: () => api.get('/movies/genres'),
  
  /**
   * Create movie (admin only)
   */
  createMovie: (movieData) => api.post('/movies', movieData),
  
  /**
   * Update movie (admin only)
   */
  updateMovie: (id, movieData) => api.put(`/movies/${id}`, movieData),
  
  /**
   * Delete movie (admin only)
   */
  deleteMovie: (id) => api.delete(`/movies/${id}`),
  
  /**
   * Get movie reviews
   */
  getMovieReviews: (id, params = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
    
    return api.get(`/movies/${id}/reviews?${queryParams.toString()}`)
  },
}

// =============================================================================
// USERS API
// =============================================================================

export const usersAPI = {
  /**
   * Get user profile
   */
  getProfile: () => api.get('/users/profile'),
  
  /**
   * Update user profile
   */
  updateProfile: (profileData) => api.put('/users/profile', profileData),
  
  /**
   * Change password
   */
  changePassword: (passwordData) => api.post('/users/change-password', passwordData),
  
  /**
   * Get user's watchlist
   */
  getWatchlist: () => api.get('/users/watchlist'),
  
  /**
   * Add movie to watchlist
   */
  addToWatchlist: (movieId) => api.post('/users/watchlist', { movieId }),
  
  /**
   * Remove movie from watchlist
   */
  removeFromWatchlist: (movieId) => api.delete(`/users/watchlist/${movieId}`),
  
  /**
   * Get user's reviews
   */
  getUserReviews: (params = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
    
    return api.get(`/users/reviews?${queryParams.toString()}`)
  },
  
  /**
   * Get user activity
   */
  getUserActivity: () => api.get('/users/activity'),
  
  /**
   * Delete user account
   */
  deleteAccount: () => api.delete('/users/account'),
}

// =============================================================================
// REVIEWS API
// =============================================================================

export const reviewsAPI = {
  /**
   * Create review
   */
  createReview: (reviewData) => api.post('/reviews', reviewData),
  
  /**
   * Get review by ID
   */
  getReview: (id) => api.get(`/reviews/${id}`),
  
  /**
   * Update review
   */
  updateReview: (id, reviewData) => api.put(`/reviews/${id}`, reviewData),
  
  /**
   * Delete review
   */
  deleteReview: (id) => api.delete(`/reviews/${id}`),
  
  /**
   * Vote on review helpfulness
   */
  voteReview: (id, vote) => api.post(`/reviews/${id}/vote`, { vote }),
  
  /**
   * Remove vote from review
   */
  removeVote: (id) => api.delete(`/reviews/${id}/vote`),
  
  /**
   * Get review votes
   */
  getReviewVotes: (id) => api.get(`/reviews/${id}/votes`),
  
  /**
   * Get reviews by user
   */
  getUserReviews: (userId, params = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    if (params.sortBy) queryParams.append('sortBy', params.sortBy)
    if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder)
    
    return api.get(`/reviews/user/${userId}?${queryParams.toString()}`)
  },
  
  /**
   * Get recent reviews
   */
  getRecentReviews: (params = {}) => {
    const queryParams = new URLSearchParams()
    
    if (params.page) queryParams.append('page', params.page)
    if (params.limit) queryParams.append('limit', params.limit)
    
    return api.get(`/reviews/recent?${queryParams.toString()}`)
  },
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Handle API errors consistently
 */
export const handleAPIError = (error) => {
  if (error.response) {
    return error.response.data.message || 'An error occurred'
  } else if (error.request) {
    return 'Network error. Please check your connection.'
  } else {
    return 'An unexpected error occurred'
  }
}

/**
 * Create query string from object
 */
export const createQueryString = (params) => {
  const queryParams = new URLSearchParams()
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, value)
    }
  })
  
  return queryParams.toString()
}

/**
 * Upload file helper
 */
export const uploadFile = async (file, endpoint = '/upload') => {
  const formData = new FormData()
  formData.append('file', file)
  
  return api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

// Export the main api instance for custom requests
export default api
