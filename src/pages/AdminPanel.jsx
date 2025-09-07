/**
 * Admin Panel Page Component
 * 
 * The admin panel page that allows administrators to manage movies,
 * users, and other system settings.
 * 
 */

import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { moviesAPI } from '../services/api'
import MovieCard from '../components/ui/MovieCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Button from '../components/ui/Button'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Film, 
  BarChart3,
  Settings,
  Shield
} from 'lucide-react'

const AdminPanel = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('movies')
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await moviesAPI.getMovies({ limit: 50 })
        setMovies(response.data.data.movies)
      } catch (err) {
        console.error('Error fetching movies:', err)
        setError('Failed to load movies')
      } finally {
        setLoading(false)
      }
    }

    fetchMovies()
  }, [])

  const handleDeleteMovie = async (movieId) => {
    if (confirm('Are you sure you want to delete this movie? This action cannot be undone.')) {
      try {
        await moviesAPI.deleteMovie(movieId)
        setMovies(prev => prev.filter(movie => movie._id !== movieId))
      } catch (err) {
        console.error('Error deleting movie:', err)
      }
    }
  }

  const tabs = [
    { id: 'movies', name: 'Movies', icon: Film },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'analytics', name: 'Analytics', icon: BarChart3 },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading admin panel..." />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Admin Panel</h1>
              <p className="text-gray-400">Manage your streaming platform</p>
            </div>
          </div>
          
          <div className="bg-yellow-900/50 border border-yellow-500 rounded-lg p-4">
            <p className="text-yellow-400 text-sm">
              <strong>Admin Access:</strong> You have full administrative privileges. 
              Use this panel responsibly to manage the platform.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-dark-700 mb-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-500'
                      : 'border-transparent text-gray-400 hover:text-white hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Movies Tab */}
        {activeTab === 'movies' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Movie Management</h2>
              <Button className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add Movie</span>
              </Button>
            </div>

            {error ? (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold text-white mb-4">Error Loading Movies</h3>
                <p className="text-gray-400 mb-6">{error}</p>
                <Button onClick={() => window.location.reload()}>
                  Try Again
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
                  {movies.map((movie) => (
                    <div key={movie._id} className="relative group">
                      <MovieCard movie={movie} showAddToWatchlist={false} />
                      
                      {/* Admin Actions */}
                      <div className="absolute top-2 right-2 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button
                          onClick={() => {
                            // Edit movie functionality
                            console.log('Edit movie:', movie._id)
                          }}
                          className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors duration-200"
                          title="Edit movie"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => handleDeleteMovie(movie._id)}
                          className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors duration-200"
                          title="Delete movie"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                  <h3 className="text-lg font-semibold text-white mb-4">Quick Stats</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">{movies.length}</div>
                      <div className="text-gray-400 text-sm">Total Movies</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">
                        {movies.filter(m => m.isFeatured).length}
                      </div>
                      <div className="text-gray-400 text-sm">Featured</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">
                        {movies.filter(m => m.isTrending).length}
                      </div>
                      <div className="text-gray-400 text-sm">Trending</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">
                        {movies.filter(m => m.isNewRelease).length}
                      </div>
                      <div className="text-gray-400 text-sm">New Releases</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">User Management</h2>
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <p className="text-gray-400">
                User management functionality would be implemented here.
              </p>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">Analytics Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                <h3 className="text-lg font-semibold text-white mb-4">Total Views</h3>
                <div className="text-3xl font-bold text-primary-500">
                  {movies.reduce((sum, movie) => sum + movie.viewCount, 0).toLocaleString()}
                </div>
              </div>
              
              <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                <h3 className="text-lg font-semibold text-white mb-4">Average Rating</h3>
                <div className="text-3xl font-bold text-yellow-500">
                  {(movies.reduce((sum, movie) => sum + movie.averageRating, 0) / movies.length).toFixed(1)}
                </div>
              </div>
              
              <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                <h3 className="text-lg font-semibold text-white mb-4">Total Reviews</h3>
                <div className="text-3xl font-bold text-green-500">
                  {movies.reduce((sum, movie) => sum + movie.totalRatings, 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-6">System Settings</h2>
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <p className="text-gray-400">
                System settings and configuration options would be implemented here.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminPanel
