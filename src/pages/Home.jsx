/**
 * Home Page Component
 * 
 * The main landing page that showcases featured content, trending movies,
 * and provides an overview of the platform. This is the first page users see.
 * 
 */

import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { moviesAPI } from '../services/api'
import MovieCard from '../components/ui/MovieCard'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Button from '../components/ui/Button'
import { 
  Play, 
  Star, 
  TrendingUp, 
  Calendar,
  ArrowRight,
  Film,
  Users,
  Award
} from 'lucide-react'

const Home = () => {
  const { isAuthenticated } = useAuth()
  const [featuredMovies, setFeaturedMovies] = useState([])
  const [trendingMovies, setTrendingMovies] = useState([])
  const [newReleases, setNewReleases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch home page data
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch data in parallel
        const [featuredResponse, trendingResponse, newReleasesResponse] = await Promise.all([
          moviesAPI.getFeaturedMovies(5),
          moviesAPI.getTrendingMovies(8),
          moviesAPI.getNewReleaseMovies(8)
        ])

        setFeaturedMovies(featuredResponse.data.data.movies)
        setTrendingMovies(trendingResponse.data.data.movies)
        setNewReleases(newReleasesResponse.data.data.movies)
      } catch (err) {
        console.error('Error fetching home data:', err)
        setError('Failed to load content. Please try again later.')
      } finally {
        setLoading(false)
      }
    }

    fetchHomeData()
  }, [])

  // Get the first featured movie for hero section
  const heroMovie = featuredMovies[0]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner size="lg" text="Loading amazing content..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Oops! Something went wrong</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      {heroMovie && (
        <section className="relative h-screen flex items-center justify-center overflow-hidden">
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${heroMovie.backdropImage})`
            }}
          />
          
          {/* Hero Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                {heroMovie.title}
              </h1>
              
              <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto">
                {heroMovie.shortDescription || heroMovie.description}
              </p>
              
              <div className="flex items-center justify-center space-x-6 mb-8 text-gray-300">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-5 h-5" />
                  <span>{heroMovie.releaseYear}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span>{heroMovie.averageRating.toFixed(1)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Film className="w-5 h-5" />
                  <span>{heroMovie.primaryGenre}</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link to={`/movies/${heroMovie._id}`}>
                  <Button size="lg" className="flex items-center space-x-2">
                    <Play className="w-5 h-5" />
                    <span>Watch Now</span>
                  </Button>
                </Link>
                
                {!isAuthenticated && (
                  <Link to="/register">
                    <Button variant="outline" size="lg">
                      Start Free Trial
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
          
          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white rounded-full mt-2"></div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Movies Section */}
      {featuredMovies.length > 0 && (
        <section className="py-16 bg-dark-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white flex items-center space-x-2">
                <Star className="w-8 h-8 text-yellow-400" />
                <span>Featured Movies</span>
              </h2>
              <Link 
                to="/movies?featured=true"
                className="flex items-center space-x-1 text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
              {featuredMovies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Movies Section */}
      {trendingMovies.length > 0 && (
        <section className="py-16 bg-dark-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-8 h-8 text-green-400" />
                <span>Trending Now</span>
              </h2>
              <Link 
                to="/movies?trending=true"
                className="flex items-center space-x-1 text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {trendingMovies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Releases Section */}
      {newReleases.length > 0 && (
        <section className="py-16 bg-dark-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-white flex items-center space-x-2">
                <Calendar className="w-8 h-8 text-blue-400" />
                <span>New Releases</span>
              </h2>
              <Link 
                to="/movies?newRelease=true"
                className="flex items-center space-x-1 text-primary-500 hover:text-primary-400 transition-colors duration-200"
              >
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newReleases.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="py-16 bg-dark-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-4">
              Why Choose Nepal-Flix?
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Experience the best in streaming with our curated collection of movies and shows
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Film className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Curated Content</h3>
              <p className="text-gray-400">
                Hand-picked movies and shows from around the world, carefully selected for quality and entertainment value.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Community Driven</h3>
              <p className="text-gray-400">
                Join a community of movie lovers. Rate, review, and discover new favorites through user recommendations.
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Premium Quality</h3>
              <p className="text-gray-400">
                Enjoy high-definition streaming with multiple quality options and seamless playback across all devices.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      {!isAuthenticated && (
        <section className="py-16 bg-gradient-to-r from-primary-600 to-primary-700">
          <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Start Streaming?
            </h2>
            <p className="text-primary-100 text-lg mb-8">
              Join thousands of movie lovers and start your streaming journey today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/register">
                <Button variant="secondary" size="lg">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/movies">
                <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-primary-600">
                  Browse Movies
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default Home
