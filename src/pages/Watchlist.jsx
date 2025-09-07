/**
 * Watchlist Page Component
 * 
 * The watchlist page that displays all movies in the user's watchlist
 * with options to remove movies and view details.
 * 
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usersAPI } from '../services/api'
import MovieCard from '../components/ui/MovieCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Heart, Trash2, Eye } from 'lucide-react'

const Watchlist = () => {
  const { user } = useAuth()
  const [watchlist, setWatchlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [removingMovie, setRemovingMovie] = useState(null)

  useEffect(() => {
    const fetchWatchlist = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await usersAPI.getWatchlist()
        setWatchlist(response.data.data.watchlist)
      } catch (err) {
        console.error('Error fetching watchlist:', err)
        setError('Failed to load watchlist')
      } finally {
        setLoading(false)
      }
    }

    fetchWatchlist()
  }, [])

  const handleRemoveFromWatchlist = async (movieId) => {
    setRemovingMovie(movieId)
    try {
      await usersAPI.removeFromWatchlist(movieId)
      setWatchlist(prev => prev.filter(movie => movie._id !== movieId))
    } catch (err) {
      console.error('Error removing from watchlist:', err)
    } finally {
      setRemovingMovie(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading your watchlist..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Oops! Something went wrong</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center space-x-2">
            <Heart className="w-8 h-8 text-red-400" />
            <span>Your Watchlist</span>
          </h1>
          <p className="text-gray-400">
            {watchlist.length > 0 
              ? `${watchlist.length} movie${watchlist.length === 1 ? '' : 's'} saved for later`
              : 'No movies in your watchlist yet'
            }
          </p>
        </div>

        {watchlist.length > 0 ? (
          <>
            {/* Watchlist Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {watchlist.map((movie) => (
                <div key={movie._id} className="relative group">
                  <MovieCard 
                    movie={movie}
                    showAddToWatchlist={false}
                  />
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveFromWatchlist(movie._id)}
                    disabled={removingMovie === movie._id}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-700 disabled:opacity-50"
                    title="Remove from watchlist"
                  >
                    {removingMovie === movie._id ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/movies"
                  className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors duration-200"
                >
                  <Eye className="w-4 h-4" />
                  <span>Browse More Movies</span>
                </Link>
                
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to clear your entire watchlist?')) {
                      // Clear all watchlist items
                      watchlist.forEach(movie => {
                        usersAPI.removeFromWatchlist(movie._id)
                      })
                      setWatchlist([])
                    }
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Clear All</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-16">
            <div className="w-32 h-32 bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-16 h-16 text-gray-400" />
            </div>
            
            <h2 className="text-2xl font-bold text-white mb-4">Your watchlist is empty</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">
              Start building your watchlist by adding movies you want to watch later. 
              Click the heart icon on any movie to add it to your watchlist.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link
                to="/movies"
                className="btn-primary btn-lg"
              >
                Browse Movies
              </Link>
              
              <Link
                to="/dashboard"
                className="btn-outline btn-lg"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Watchlist
