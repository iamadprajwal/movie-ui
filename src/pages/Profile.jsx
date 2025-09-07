/**
 * Profile Page Component
 * 
 * The user profile page that allows users to view and edit their profile information,
 * change password, and manage account settings.
 * 
 */

import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useForm } from 'react-hook-form'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Save,
  Key,
  Settings
} from 'lucide-react'

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Profile form
  const profileForm = useForm({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      preferences: {
        theme: user?.preferences?.theme || 'dark',
        emailNotifications: user?.preferences?.emailNotifications ?? true,
        language: user?.preferences?.language || 'en'
      }
    }
  })

  // Password form
  const passwordForm = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  })

  const onProfileSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const result = await updateProfile(data)
      if (result.success) {
        // Form will automatically update with new data
      }
    } catch (error) {
      console.error('Profile update error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const onPasswordSubmit = async (data) => {
    setIsSubmitting(true)
    try {
      const result = await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      })
      if (result.success) {
        passwordForm.reset()
      }
    } catch (error) {
      console.error('Password change error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'password', name: 'Password', icon: Key },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  return (
    <div className="min-h-screen bg-dark-900 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Profile Settings</h1>
          <p className="text-gray-400">
            Manage your account information and preferences
          </p>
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

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-6">Profile Information</h2>
            
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="First Name"
                  type="text"
                  placeholder="Enter your first name"
                  disabled={isSubmitting}
                  error={profileForm.formState.errors.firstName?.message}
                  {...profileForm.register('firstName', {
                    maxLength: {
                      value: 50,
                      message: 'First name cannot exceed 50 characters'
                    }
                  })}
                  icon={<User className="w-5 h-5 text-gray-400" />}
                />
                
                <Input
                  label="Last Name"
                  type="text"
                  placeholder="Enter your last name"
                  disabled={isSubmitting}
                  error={profileForm.formState.errors.lastName?.message}
                  {...profileForm.register('lastName', {
                    maxLength: {
                      value: 50,
                      message: 'Last name cannot exceed 50 characters'
                    }
                  })}
                  icon={<User className="w-5 h-5 text-gray-400" />}
                />
              </div>

              <Input
                label="Username"
                type="text"
                value={user?.username}
                disabled
                helperText="Username cannot be changed"
                icon={<User className="w-5 h-5 text-gray-400" />}
              />

              <Input
                label="Email Address"
                type="email"
                value={user?.email}
                disabled
                helperText="Email cannot be changed"
                icon={<Mail className="w-5 h-5 text-gray-400" />}
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Password Tab */}
        {activeTab === 'password' && (
          <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-6">Change Password</h2>
            
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-6">
              <div className="relative">
                <Input
                  label="Current Password"
                  type={showCurrentPassword ? 'text' : 'password'}
                  placeholder="Enter your current password"
                  required
                  disabled={isSubmitting}
                  error={passwordForm.formState.errors.currentPassword?.message}
                  {...passwordForm.register('currentPassword', {
                    required: 'Current password is required'
                  })}
                  icon={<Lock className="w-5 h-5 text-gray-400" />}
                />
                
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-white transition-colors duration-200"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  disabled={isSubmitting}
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="New Password"
                  type={showNewPassword ? 'text' : 'password'}
                  placeholder="Enter your new password"
                  required
                  disabled={isSubmitting}
                  error={passwordForm.formState.errors.newPassword?.message}
                  {...passwordForm.register('newPassword', {
                    required: 'New password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
                    }
                  })}
                  icon={<Lock className="w-5 h-5 text-gray-400" />}
                />
                
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-white transition-colors duration-200"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  disabled={isSubmitting}
                >
                  {showNewPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              <div className="relative">
                <Input
                  label="Confirm New Password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your new password"
                  required
                  disabled={isSubmitting}
                  error={passwordForm.formState.errors.confirmPassword?.message}
                  {...passwordForm.register('confirmPassword', {
                    required: 'Please confirm your new password',
                    validate: value => value === passwordForm.watch('newPassword') || 'Passwords do not match'
                  })}
                  icon={<Lock className="w-5 h-5 text-gray-400" />}
                />
                
                <button
                  type="button"
                  className="absolute right-3 top-9 text-gray-400 hover:text-white transition-colors duration-200"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isSubmitting}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  <Key className="w-4 h-4" />
                  <span>Change Password</span>
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-dark-800 rounded-lg p-6 border border-dark-700">
            <h2 className="text-xl font-semibold text-white mb-6">Account Settings</h2>
            
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Theme Preference
                  </label>
                  <select
                    {...profileForm.register('preferences.theme')}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="dark">Dark</option>
                    <option value="light">Light</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Language
                  </label>
                  <select
                    {...profileForm.register('preferences.language')}
                    className="w-full px-3 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="emailNotifications"
                    {...profileForm.register('preferences.emailNotifications')}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-dark-600 rounded bg-dark-800"
                  />
                  <label htmlFor="emailNotifications" className="ml-2 block text-sm text-gray-300">
                    Receive email notifications
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={isSubmitting}
                  disabled={isSubmitting}
                  className="flex items-center space-x-2"
                >
                  <Settings className="w-4 h-4" />
                  <span>Save Settings</span>
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Account Information */}
        <div className="mt-8 bg-dark-800 rounded-lg p-6 border border-dark-700">
          <h3 className="text-lg font-semibold text-white mb-4">Account Information</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-400">Account Created:</span>
              <span className="text-white ml-2">
                {new Date(user?.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div>
              <span className="text-gray-400">Last Login:</span>
              <span className="text-white ml-2">
                {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
              </span>
            </div>
            <div>
              <span className="text-gray-400">User Role:</span>
              <span className="text-white ml-2 capitalize">{user?.role}</span>
            </div>
            <div>
              <span className="text-gray-400">Account Status:</span>
              <span className="text-green-400 ml-2">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile
