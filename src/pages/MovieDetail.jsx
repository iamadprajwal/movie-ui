/**
 * Movie Detail Page Component
 * 
 * The movie detail page that displays comprehensive information about a movie,
 * including reviews, cast, and related content.
 * 
 */

import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { moviesAPI, usersAPI, reviewsAPI } from '../services/api'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Button from '../components/ui/Button'
import { 
  Play, 
  Plus, 
  Check, 
  Star, 
  Clock, 
  Calendar,
  Users,
  Heart,
  MessageCircle,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react'

const MovieDetail = () => {
  const { id } = useParams()
  const { user, isAuthenticated } = useAuth()
  
  const [movie, setMovie] = useState(null)
  const [reviews, setReviews] = useState([])
  const [isInWatchlist, setIsInWatchlist] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [watchlistLoading, setWatchlistLoading] = useState(false)

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await moviesAPI.getMovie(id)
        const movieData = response.data.data
        
        setMovie(movieData.movie)
        setReviews(movieData.reviews)
        setIsInWatchlist(movieData.isInWatchlist)
      } catch (err) {
        console.error('Error fetching movie:', err)
        setError('Failed to load movie details')
      } finally {
        setLoading(false)
      }
    }

    fetchMovieData()
  }, [id])

  const handleWatchlistToggle = async () => {
    if (!isAuthenticated) {
      // Redirect to login
      window.location.href = '/login'
      return
    }

    setWatchlistLoading(true)
    try {
      if (isInWatchlist) {
        await usersAPI.removeFromWatchlist(id)
        setIsInWatchlist(false)
      } else {
        await usersAPI.addToWatchlist(id)
        setIsInWatchlist(true)
      }
    } catch (err) {
      console.error('Error updating watchlist:', err)
    } finally {
      setWatchlistLoading(false)
    }
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading movie details..." />
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Movie not found</h2>
          <p className="text-gray-400 mb-6">{error || 'The movie you are looking for does not exist.'}</p>
          <Link to="/movies">
            <Button>Browse Movies</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Hero Section */}
      <div className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.8)), url(${movie.backdropImage})`
          }}
        />
        
        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Movie Info */}
            <div>
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                {movie.title}
              </h1>
              
              <div className="flex items-center space-x-6 mb-6 text-gray-300">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-5 h-5" />
                  <span>{movie.releaseYear}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-5 h-5" />
                  <span>{formatDuration(movie.duration)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span>{movie.averageRating.toFixed(1)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="w-5 h-5" />
                  <span>{movie.totalRatings} reviews</span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                {movie.genres.map((genre) => (
                  <span 
                    key={genre}
                    className="px-3 py-1 bg-primary-600 text-white text-sm rounded-full"
                  >
                    {genre}
                  </span>
                ))}
              </div>
              
              <p className="text-lg text-gray-200 mb-8 leading-relaxed">
                {movie.description}
              </p>
              
              <div className="flex flex-col sm:flex-row items-start space-y-4 sm:space-y-0 sm:space-x-4">
                <Button size="lg" className="flex items-center space-x-2">
                  <Play className="w-5 h-5" />
                  <span>Watch Now</span>
                </Button>
                
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleWatchlistToggle}
                  loading={watchlistLoading}
                  className="flex items-center space-x-2"
                >
                  {isInWatchlist ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>In Watchlist</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Add to Watchlist</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
            
            {/* Movie Poster */}
            <div className="flex justify-center lg:justify-end">
              <img
                src={movie.posterImage}
                alt={movie.title}
                className="w-80 h-auto rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Movie Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Cast & Crew */}
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-white mb-6">Cast & Crew</h2>
              
              {movie.director && movie.director.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3">Director</h3>
                  <div className="flex flex-wrap gap-2">
                    {movie.director.map((director, index) => (
                      <span key={index} className="text-gray-300">
                        {director.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {movie.cast && movie.cast.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-3">Cast</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {movie.cast.slice(0, 8).map((actor, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-dark-700 rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{actor.name}</p>
                          {actor.character && (
                            <p className="text-gray-400 text-sm">{actor.character}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Reviews Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
                  <MessageCircle className="w-6 h-6" />
                  <span>Reviews</span>
                </h2>
                {isAuthenticated && (
                  <Button variant="outline">
                    Write Review
                  </Button>
                )}
              </div>
              
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review) => (
                    <div key={review._id} className="bg-dark-800 rounded-lg p-6 border border-dark-700">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {review.user.username.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="text-white font-medium">{review.user.username}</p>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`w-4 h-4 ${
                                      i < review.rating
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-600'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-gray-400 text-sm">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <button className="p-1 text-gray-400 hover:text-green-400 transition-colors duration-200">
                            <ThumbsUp className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-gray-400 hover:text-red-400 transition-colors duration-200">
                            <ThumbsDown className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      {review.title && (
                        <h3 className="text-lg font-semibold text-white mb-2">{review.title}</h3>
                      )}
                      
                      <p className="text-gray-300 leading-relaxed">{review.content}</p>
                      
                      {review.containsSpoilers && (
                        <div className="mt-3 px-3 py-1 bg-yellow-900/50 border border-yellow-500 rounded text-yellow-400 text-sm">
                           Contains spoilers
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No reviews yet</h3>
                  <p className="text-gray-400 mb-6">
                    Be the first to share your thoughts about this movie
                  </p>
                  {isAuthenticated && (
                    <Button>Write the First Review</Button>
                  )}
                </div>
              )}
            </section>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Movie Info Card */}
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700 mb-6">
              <h3 className="text-lg font-semibold text-white mb-4">Movie Information</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">Release Year</span>
                  <span className="text-white">{movie.releaseYear}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Duration</span>
                  <span className="text-white">{formatDuration(movie.duration)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Rating</span>
                  <span className="text-white">{movie.rating}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Language</span>
                  <span className="text-white">{movie.language}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Country</span>
                  <span className="text-white">{movie.country}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Quality</span>
                  <span className="text-white">{movie.quality}</span>
                </div>
              </div>
            </div>
            
            {/* Rating Stats */}
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
              <h3 className="text-lg font-semibold text-white mb-4">Rating Statistics</h3>
              
              <div className="text-center mb-4">
                <div className="text-4xl font-bold text-white mb-2">
                  {movie.averageRating.toFixed(1)}
                </div>
                <div className="flex items-center justify-center space-x-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(movie.averageRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-600'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-400 text-sm">
                  Based on {movie.totalRatings} reviews
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MovieDetail
