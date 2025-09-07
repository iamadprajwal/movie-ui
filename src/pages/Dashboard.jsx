/**
 * Dashboard Page Component
 * 
 * The main dashboard page for authenticated users.
 * Shows personalized content, watchlist, recent activity, and recommendations.
 * 
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { moviesAPI, usersAPI } from '../services/api'
import MovieCard from '../components/ui/MovieCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { 
  User, 
  Heart, 
  Star, 
  Clock, 
  TrendingUp,
  Calendar,
  Film,
  Award,
  Activity
} from 'lucide-react'

const Dashboard = () => {
  const { user } = useAuth()
  const [watchlist, setWatchlist] = useState([])
  const [recentReviews, setRecentReviews] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [userActivity, setUserActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch user-specific data
        const [watchlistResponse, reviewsResponse, activityResponse] = await Promise.all([
          usersAPI.getWatchlist(),
          usersAPI.getUserReviews({ limit: 5 }),
          usersAPI.getUserActivity()
        ])

        setWatchlist(watchlistResponse.data.data.watchlist)
        setRecentReviews(reviewsResponse.data.data.reviews)
        setUserActivity(activityResponse.data.data.activity)

        // Fetch recommendations based on user's favorite genre
        if (activityResponse.data.data.activity.favoriteGenre) {
          const recommendationsResponse = await moviesAPI.getMovies({
            genre: activityResponse.data.data.activity.favoriteGenre,
            limit: 8
          })
          setRecommendations(recommendationsResponse.data.data.movies)
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err)
        setError('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading your dashboard..." />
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
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user?.firstName || user?.username}!
          </h1>
          <p className="text-gray-400">
            Here's what's happening with your account
          </p>
        </div>

        {/* User Stats */}
        {userActivity && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Reviews Written</p>
                  <p className="text-2xl font-bold text-white">{userActivity.reviewCount}</p>
                </div>
                <Star className="w-8 h-8 text-yellow-400" />
              </div>
            </div>
            
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Watchlist Items</p>
                  <p className="text-2xl font-bold text-white">{userActivity.watchlistCount}</p>
                </div>
                <Heart className="w-8 h-8 text-red-400" />
              </div>
            </div>
            
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Member Since</p>
                  <p className="text-2xl font-bold text-white">
                    {new Date(userActivity.accountCreated).getFullYear()}
                  </p>
                </div>
                <User className="w-8 h-8 text-blue-400" />
              </div>
            </div>
            
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">Favorite Genre</p>
                  <p className="text-2xl font-bold text-white">
                    {userActivity.favoriteGenre || 'None'}
                  </p>
                </div>
                <Film className="w-8 h-8 text-green-400" />
              </div>
            </div>
          </div>
        )}

        {/* Watchlist Section */}
        {watchlist.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <Heart className="w-6 h-6 text-red-400" />
                <span>Your Watchlist</span>
              </h2>
              <Link 
                to="/watchlist"
                className="text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                View All
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
              {watchlist.slice(0, 6).map((movie) => (
                <MovieCard 
                  key={movie._id} 
                  movie={movie}
                  showAddToWatchlist={false}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recommendations Section */}
        {recommendations.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-6 h-6 text-green-400" />
                <span>Recommended for You</span>
              </h2>
              <Link 
                to="/movies"
                className="text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                Browse All
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-6">
              {recommendations.slice(0, 6).map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </section>
        )}

        {/* Recent Reviews Section */}
        {recentReviews.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                <Star className="w-6 h-6 text-yellow-400" />
                <span>Your Recent Reviews</span>
              </h2>
              <Link 
                to="/profile"
                className="text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                View All
              </Link>
            </div>
            
            <div className="space-y-4">
              {recentReviews.map((review) => (
                <div key={review._id} className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Link 
                          to={`/movies/${review.movie._id}`}
                          className="text-white font-semibold hover:text-primary-400 transition-colors duration-200"
                        >
                          {review.movie.title}
                        </Link>
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-yellow-400 font-medium">{review.rating}</span>
                        </div>
                      </div>
                      
                      {review.title && (
                        <h3 className="text-lg font-medium text-white mb-2">{review.title}</h3>
                      )}
                      
                      <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                        {review.content}
                      </p>
                      
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                        {review.helpfulnessScore > 0 && (
                          <span>{review.helpfulnessScore}% helpful</span>
                        )}
                      </div>
                    </div>
                    
                    <img 
                      src={review.movie.posterImage} 
                      alt={review.movie.title}
                      className="w-16 h-24 object-cover rounded-lg ml-4"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick Actions */}
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link 
              to="/movies"
              className="bg-dark-800 rounded-lg p-6 border border-dark-700 hover:border-primary-500 transition-colors duration-200 group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center group-hover:bg-primary-700 transition-colors duration-200">
                  <Film className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Browse Movies</h3>
                  <p className="text-gray-400 text-sm">Discover new content</p>
                </div>
              </div>
            </Link>
            
            <Link 
              to="/watchlist"
              className="bg-dark-800 rounded-lg p-6 border border-dark-700 hover:border-primary-500 transition-colors duration-200 group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center group-hover:bg-red-700 transition-colors duration-200">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Your Watchlist</h3>
                  <p className="text-gray-400 text-sm">Manage saved movies</p>
                </div>
              </div>
            </Link>
            
            <Link 
              to="/profile"
              className="bg-dark-800 rounded-lg p-6 border border-dark-700 hover:border-primary-500 transition-colors duration-200 group"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center group-hover:bg-blue-700 transition-colors duration-200">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-semibold">Profile Settings</h3>
                  <p className="text-gray-400 text-sm">Update your account</p>
                </div>
              </div>
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
