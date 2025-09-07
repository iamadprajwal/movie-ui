/**
 * Movie Card Component
 * 
 * A reusable movie card component that displays movie information
 * in a visually appealing card format. Used in movie listings and grids.
 * 
 */

import React from 'react'
import { Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { Star, Clock, Play, Plus, Check, Film } from 'lucide-react'

const MovieCard = ({
  movie,
  showAddToWatchlist = true,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  isInWatchlist = false,
  className = ''
}) => {
  const {
    _id,
    title,
    posterImage,
    releaseYear,
    duration,
    averageRating,
    genres = [],
    primaryGenre
  } = movie

  // Format duration
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  // Handle image error
  const handleImageError = (e) => {
    // Hide the image and show a placeholder div instead
    e.target.style.display = 'none'
    const placeholder = e.target.nextElementSibling
    if (placeholder) {
      placeholder.style.display = 'flex'
    }
  }

  return (
    <div className={clsx('movie-card group', className)}>
      {/* Movie Poster */}
      <div className="relative overflow-hidden rounded-lg">
        <Link to={`/movies/${_id}`}>
          <img
            src={posterImage}
            alt={title}
            className="movie-card-image w-full h-full object-cover"
            onError={handleImageError}
            loading="lazy"
          />
          {/* Placeholder for failed images */}
          <div 
            className="absolute inset-0 bg-dark-700 flex items-center justify-center text-gray-400"
            style={{ display: 'none' }}
          >
            <div className="text-center">
              <Film className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">No Image</p>
            </div>
          </div>
        </Link>
        
        {/* Overlay with actions */}
        <div className="movie-card-overlay absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="absolute bottom-0 left-0 right-0 p-4">
            {/* Movie Info */}
            <div className="mb-3">
              <h3 className="font-semibold text-white text-lg mb-1 line-clamp-2">
                {title}
              </h3>
              <div className="flex items-center gap-4 text-sm text-gray-300">
                <span>{releaseYear}</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatDuration(duration)}
                </div>
                {averageRating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span>{averageRating.toFixed(1)}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <Link
                to={`/movies/${_id}`}
                className="flex-1 bg-white text-black px-4 py-2 rounded-md font-medium text-sm hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                View Details
              </Link>
              
              {showAddToWatchlist && (
                <button
                  onClick={() => {
                    if (isInWatchlist) {
                      onRemoveFromWatchlist?.(_id)
                    } else {
                      onAddToWatchlist?.(_id)
                    }
                  }}
                  className={clsx(
                    'p-2 rounded-md transition-colors duration-200',
                    isInWatchlist
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-dark-700 text-white hover:bg-dark-600'
                  )}
                  title={isInWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}
                >
                  {isInWatchlist ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Movie Details (visible on mobile) */}
      <div className="mt-3 md:hidden">
        <h3 className="font-semibold text-white text-sm mb-1 line-clamp-2">
          {title}
        </h3>
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span>{releaseYear}</span>
          <span>{formatDuration(duration)}</span>
          {averageRating > 0 && (
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span>{averageRating.toFixed(1)}</span>
            </div>
          )}
        </div>
        {primaryGenre && (
          <p className="text-xs text-gray-500 mt-1">{primaryGenre}</p>
        )}
      </div>
    </div>
  )
}

export default MovieCard
