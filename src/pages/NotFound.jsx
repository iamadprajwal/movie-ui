/**
 * 404 Not Found Page Component
 * 
 * A custom 404 page that provides a user-friendly experience
 * when users navigate to non-existent routes.
 * 
 */

import React from 'react'
import { Link } from 'react-router-dom'
import { Home, ArrowLeft, Film } from 'lucide-react'
import Button from '../components/ui/Button'

const NotFound = () => {
  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4">
      <div className="text-center max-w-md mx-auto">
        {/* 404 Animation/Icon */}
        <div className="mb-8">
          <div className="relative">
            <div className="text-9xl font-bold text-primary-600 mb-4">404</div>
            <div className="absolute -top-2 -right-2 w-16 h-16 bg-primary-600 rounded-full flex items-center justify-center">
              <Film className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        {/* Error Message */}
        <h1 className="text-3xl font-bold text-white mb-4">
          Oops! Page not found
        </h1>
        
        <p className="text-gray-400 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved. 
          Don't worry, even the best movies sometimes get lost in the shuffle.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Link to="/">
            <Button size="lg" className="flex items-center space-x-2">
              <Home className="w-5 h-5" />
              <span>Go Home</span>
            </Button>
          </Link>
          
          <button 
            onClick={() => window.history.back()}
            className="btn-outline btn-lg flex items-center space-x-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Go Back</span>
          </button>
        </div>

        {/* Helpful Links */}
        <div className="mt-12 pt-8 border-t border-dark-700">
          <p className="text-gray-500 text-sm mb-4">Or try one of these popular pages:</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/movies" 
              className="text-primary-500 hover:text-primary-400 transition-colors duration-200 text-sm"
            >
              Browse Movies
            </Link>
            <Link 
              to="/dashboard" 
              className="text-primary-500 hover:text-primary-400 transition-colors duration-200 text-sm"
            >
              Dashboard
            </Link>
            <Link 
              to="/profile" 
              className="text-primary-500 hover:text-primary-400 transition-colors duration-200 text-sm"
            >
              Profile
            </Link>
          </div>
        </div>

        {/* Fun Fact */}
        <div className="mt-8 p-4 bg-dark-800 rounded-lg border border-dark-700">
          <p className="text-gray-400 text-sm">
            <span className="text-primary-500 font-semibold">Fun Fact:</span> The first 
            feature-length film was "The Story of the Kelly Gang" (1906), running for 
            about 70 minutes. Today, some movies run over 3 hours!
          </p>
        </div>
      </div>
    </div>
  )
}

export default NotFound
