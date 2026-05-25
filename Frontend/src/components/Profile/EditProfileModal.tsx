'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Camera, Upload, User, MapPin, Link as LinkIcon, FileText, Image, Github, Code, Trophy, Plus, Trash2 } from 'lucide-react'
import { useProfileAPI } from '../../hooks/useProfileAPI'
import toast from 'react-hot-toast'

interface EditProfileModalProps {
  isOpen: boolean
  onClose: () => void
  profile: any
  onProfileUpdate: (updatedProfile: any) => void
}

export default function EditProfileModal({ isOpen, onClose, profile, onProfileUpdate }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    name: profile.name || '',
    username: profile.username || '',
    bio: profile.bio || '',
    location: profile.location || '',
    website: profile.website || '',
    avatar: profile.avatar || '',
    bannerImage: profile.bannerImage || '',
    socialHandles: {
      github: profile.socialHandles?.github || '',
      leetcode: profile.socialHandles?.leetcode || '',
      geeksforgeeks: profile.socialHandles?.geeksforgeeks || ''
    },
    skills: profile.skills || []
  })
  const [loading, setLoading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar || '')
  const [bannerPreview, setBannerPreview] = useState(profile.bannerImage || '')
  const [newSkill, setNewSkill] = useState({ name: '', level: 'Beginner', color: '#3B82F6' })

  const { updateProfile } = useProfileAPI()

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('socialHandles.')) {
      const socialField = field.split('.')[1]
      setFormData(prev => ({
        ...prev,
        socialHandles: {
          ...prev.socialHandles,
          [socialField]: value
        }
      }))
    } else {
      setFormData(prev => ({ ...prev, [field]: value }))
    }
  }

  const handleImageUpload = (type: 'avatar' | 'banner', event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        if (type === 'avatar') {
          setAvatarPreview(result)
          setFormData(prev => ({ ...prev, avatar: result }))
        } else {
          setBannerPreview(result)
          setFormData(prev => ({ ...prev, bannerImage: result }))
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const addSkill = () => {
    if (!newSkill.name.trim()) return
    
    const skill = {
      ...newSkill,
      name: newSkill.name.trim()
    }
    
    setFormData(prev => ({
      ...prev,
      skills: [...prev.skills, skill]
    }))
    
    setNewSkill({ name: '', level: 'Beginner', color: '#3B82F6' })
  }

  const removeSkill = (index: number) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter((_: any, i: number) => i !== index)
    }))
  }

  const validateSocialHandle = (platform: string, handle: string) => {
    if (!handle) return true 
    
    const cleanHandle = handle.replace('@', '')
    
    switch (platform) {
      case 'github':
        return /^[a-zA-Z0-9]([a-zA-Z0-9-]){0,38}$/.test(cleanHandle)
      case 'leetcode':
        return /^[a-zA-Z0-9_-]{1,20}$/.test(cleanHandle)
      case 'geeksforgeeks':
        return /^[a-zA-Z0-9_-]{1,30}$/.test(cleanHandle)
      default:
        return true
    }
  }


  // In your handleSubmit function:
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);

  try {
    // Upload images to Cloudinary if they've changed
    let avatarUrl = formData.avatar;
    let bannerUrl = formData.bannerImage;
    
    if (avatarPreview !== profile.avatar) {
      const avatarUploadResponse = await uploadToCloudinary(avatarPreview,"user_img");
      avatarUrl = avatarUploadResponse.secure_url;
    }
    
    if (bannerPreview !== profile.bannerImage) {
      const bannerUploadResponse = await uploadToCloudinary(bannerPreview,"user_banner");
      bannerUrl = bannerUploadResponse.secure_url;
    }

    // Update profile with Cloudinary URLs
    const updatedProfile = await updateProfile({
      ...formData,
      avatar: avatarUrl,
      bannerImage: bannerUrl,
      // ... rest of your data
    });

    if (updatedProfile) {
      onProfileUpdate(updatedProfile);
      toast.success('Profile updated successfully!');
      onClose();
    }
  } catch (error) {
    toast.error('Failed to update profile');
    console.error(error);
  } finally {
    setLoading(false);
  }
};

// Helper function for Cloudinary upload
const uploadToCloudinary = async (imageData, folderName = "default_folder") => {
  // Skip if already a URL
  if (!imageData.startsWith('data:')) {
    return { secure_url: imageData };
  }

  try {
    // Convert base64 to blob
    const blob = await fetch(imageData).then(r => r.blob());

    const formData = new FormData();
    formData.append('file', blob);
    formData.append('upload_preset', 'user_img'); // Required
    formData.append('cloud_name', 'dnkmgwofl');
    formData.append('folder', folderName); // Add this line

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/dnkmgwofl/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cloudinary error details:', errorData);
      throw new Error(`Image upload failed: ${errorData.message || 'Unknown error'}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};


  if (!isOpen) return null

  const skillLevels = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
  const skillColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
    '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
  ]

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Edit Profile</h2>
              <p className="text-white/80">Update your profile information</p>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Banner Image */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Banner Image
                </label>
                <div className="relative">
                  <div className="w-full h-32 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl overflow-hidden">
                    {bannerPreview && (
                      <img
                        src={bannerPreview}
                        alt="Banner preview"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <label className="cursor-pointer bg-white/20 hover:bg-white/30 rounded-full p-3 transition-colors">
                        <Image className="h-6 w-6 text-white" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload('banner', e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Avatar */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Profile Picture
                </label>
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <img
                      src={avatarPreview || 'https://via.placeholder.com/80'}
                      alt="Avatar preview"
                      className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-dark-700 shadow-lg"
                    />
                    <label className="absolute bottom-0 right-0 bg-primary-500 hover:bg-primary-600 rounded-full p-2 cursor-pointer transition-colors">
                      <Camera className="h-4 w-4 text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload('avatar', e)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p>Click the camera icon to upload a new profile picture</p>
                    <p>Recommended: Square image, at least 200x200px</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                        placeholder="Enter your full name"
                        required
                      />
                    </div>
                  </div>

                  {/* Username */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Username *
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">@</span>
                      <input
                        type="text"
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                        className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                        placeholder="username"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Only lowercase letters, numbers, and underscores allowed</p>
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                        placeholder="City, Country"
                      />
                    </div>
                  </div>

                  {/* Website */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Website
                    </label>
                    <div className="relative">
                      <LinkIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                      <input
                        type="url"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
                        placeholder="https://yourwebsite.com"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-4">
                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Bio
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                      <textarea
                        value={formData.bio}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        rows={4}
                        maxLength={160}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
                        placeholder="Tell us about yourself..."
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{formData.bio.length}/160 characters</p>
                  </div>

                  {/* Social Handles */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Social Handles
                    </h3>
                    <div className="space-y-3">
                      {/* GitHub */}
                      <div>
                        <div className="relative">
                          <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                          <input
                            type="text"
                            value={formData.socialHandles.github}
                            onChange={(e) => handleInputChange('socialHandles.github', e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all text-sm"
                            placeholder="GitHub username"
                          />
                        </div>
                      </div>

                      {/* LeetCode */}
                      <div>
                        <div className="relative">
                          <Code className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                          <input
                            type="text"
                            value={formData.socialHandles.leetcode}
                            onChange={(e) => handleInputChange('socialHandles.leetcode', e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all text-sm"
                            placeholder="LeetCode username"
                          />
                        </div>
                      </div>

                      {/* GeeksforGeeks */}
                      <div>
                        <div className="relative">
                          <Trophy className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                          <input
                            type="text"
                            value={formData.socialHandles.geeksforgeeks}
                            onChange={(e) => handleInputChange('socialHandles.geeksforgeeks', e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all text-sm"
                            placeholder="GeeksforGeeks username"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Skills Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Skills & Technologies
                </h3>
                
                {/* Add New Skill */}
                <div className="bg-gray-50 dark:bg-dark-700 rounded-xl p-4 mb-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={newSkill.name}
                      onChange={(e) => setNewSkill(prev => ({ ...prev, name: e.target.value }))}
                      className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-800 text-sm"
                      placeholder="Skill name"
                    />
                    <select
                      value={newSkill.level}
                      onChange={(e) => setNewSkill(prev => ({ ...prev, level: e.target.value }))}
                      className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-800 text-sm"
                    >
                      {skillLevels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                    <select
                      value={newSkill.color}
                      onChange={(e) => setNewSkill(prev => ({ ...prev, color: e.target.value }))}
                      className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-dark-800 text-sm"
                    >
                      {skillColors.map(color => (
                        <option key={color} value={color}>
                          {color}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addSkill}
                      className="flex items-center justify-center px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Skills List */}
                <div className="flex flex-wrap gap-2">
                  {formData.skills.map((skill: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center space-x-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg px-3 py-2"
                    >
                      <div 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: skill.color }}
                      />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {skill.name}
                      </span>
                      <span className="text-xs bg-gray-100 dark:bg-dark-600 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                        {skill.level}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}