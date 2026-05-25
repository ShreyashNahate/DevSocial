'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Calendar, Award, Code, GitBranch, Star, ExternalLink, Play, MessageSquare, Image, Link as LinkIcon } from 'lucide-react'

interface AddItemModalProps {
  isOpen: boolean
  onClose: () => void
  type: 'project' | 'activity' | 'achievement' | 'codeClip' | 'codeSnippet' | 'feedPost'
  onAdd: (item: any) => Promise<void>
}

export default function AddItemModal({ isOpen, onClose, type, onAdd }: AddItemModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<any>({})

  const resetForm = () => {
    setFormData({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await onAdd(formData)
      resetForm()
      onClose()
    } catch (error) {
      console.error('Failed to add item:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const getIcon = () => {
    switch (type) {
      case 'project': return Code
      case 'activity': return GitBranch
      case 'achievement': return Award
      case 'codeClip': return Play
      case 'codeSnippet': return Code
      case 'feedPost': return MessageSquare
      default: return Plus
    }
  }

  const getTitle = () => {
    switch (type) {
      case 'project': return 'Add New Project'
      case 'activity': return 'Add New Activity'
      case 'achievement': return 'Add New Achievement'
      case 'codeClip': return 'Add New Code Clip'
      case 'codeSnippet': return 'Add New Code Snippet'
      case 'feedPost': return 'Create New Post'
      default: return 'Add Item'
    }
  }

  const getColor = () => {
    switch (type) {
      case 'project': return 'text-blue-500 bg-blue-100 dark:bg-blue-900/20'
      case 'activity': return 'text-green-500 bg-green-100 dark:bg-green-900/20'
      case 'achievement': return 'text-purple-500 bg-purple-100 dark:bg-purple-900/20'
      case 'codeClip': return 'text-red-500 bg-red-100 dark:bg-red-900/20'
      case 'codeSnippet': return 'text-indigo-500 bg-indigo-100 dark:bg-indigo-900/20'
      case 'feedPost': return 'text-orange-500 bg-orange-100 dark:bg-orange-900/20'
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-800'
    }
  }

  const renderProjectForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Project Name *
        </label>
        <input
          type="text"
          value={formData.name || ''}
          onChange={(e) => handleInputChange('name', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter project name"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="Describe your project"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Primary Language
          </label>
          <select
            value={formData.language || ''}
            onChange={(e) => handleInputChange('language', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          >
            <option value="">Select language</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Python">Python</option>
            <option value="Java">Java</option>
            <option value="C++">C++</option>
            <option value="Go">Go</option>
            <option value="Rust">Rust</option>
            <option value="PHP">PHP</option>
            <option value="Ruby">Ruby</option>
            <option value="Swift">Swift</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Status
          </label>
          <select
            value={formData.status || 'completed'}
            onChange={(e) => handleInputChange('status', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          >
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
            <option value="planned">Planned</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Live URL (Optional)
        </label>
        <div className="relative">
          <ExternalLink className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="url"
            value={formData.liveUrl || ''}
            onChange={(e) => handleInputChange('liveUrl', e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
            placeholder="https://your-project.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Technologies Used
        </label>
        <input
          type="text"
          value={formData.technologiesInput || ''}
          onChange={(e) => {
            handleInputChange('technologiesInput', e.target.value)
            handleInputChange('technologies', e.target.value.split(',').map(t => t.trim()).filter(t => t))
          }}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="React, Node.js, MongoDB (comma separated)"
        />
        <p className="text-xs text-gray-500 mt-1">Separate technologies with commas</p>
      </div>
    </div>
  )

  const renderActivityForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Activity Type *
        </label>
        <select
          value={formData.type || ''}
          onChange={(e) => handleInputChange('type', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          required
        >
          <option value="">Select type</option>
          <option value="commit">Code Commit</option>
          <option value="release">Project Release</option>
          <option value="contribution">Open Source Contribution</option>
          <option value="learning">Learning Achievement</option>
          <option value="certification">Certification</option>
          <option value="speaking">Speaking Engagement</option>
          <option value="mentoring">Mentoring</option>
          <option value="hackathon">Hackathon Participation</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter activity title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="Describe what you accomplished"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Related URL (Optional)
        </label>
        <input
          type="url"
          value={formData.url || ''}
          onChange={(e) => handleInputChange('url', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="https://github.com/user/repo"
        />
      </div>
    </div>
  )

  const renderAchievementForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Achievement Title *
        </label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter achievement title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="Describe your achievement"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Category
        </label>
        <select
          value={formData.category || ''}
          onChange={(e) => {
            handleInputChange('category', e.target.value)
            // Set color based on category
            const colors = {
              'technical': 'bg-blue-500',
              'leadership': 'bg-purple-500',
              'community': 'bg-green-500',
              'learning': 'bg-yellow-500',
              'recognition': 'bg-red-500',
              'other': 'bg-gray-500'
            }
            handleInputChange('color', colors[e.target.value as keyof typeof colors] || 'bg-gray-500')
          }}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
        >
          <option value="">Select category</option>
          <option value="technical">Technical Achievement</option>
          <option value="leadership">Leadership</option>
          <option value="community">Community Contribution</option>
          <option value="learning">Learning Milestone</option>
          <option value="recognition">Recognition/Award</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Date Achieved
        </label>
        <input
          type="date"
          value={formData.dateAchieved || ''}
          onChange={(e) => handleInputChange('dateAchieved', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Verification URL (Optional)
        </label>
        <input
          type="url"
          value={formData.verificationUrl || ''}
          onChange={(e) => handleInputChange('verificationUrl', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="https://certificate-url.com"
        />
      </div>
    </div>
  )

  const renderCodeClipForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter clip title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="Describe your code clip"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Video URL *
        </label>
        <input
          type="url"
          value={formData.videoUrl || ''}
          onChange={(e) => handleInputChange('videoUrl', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="https://youtube.com/watch?v=..."
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Duration (seconds)
        </label>
        <input
          type="number"
          value={formData.duration || ''}
          onChange={(e) => handleInputChange('duration', parseInt(e.target.value))}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="60"
          min="1"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <input
          type="text"
          value={formData.tagsInput || ''}
          onChange={(e) => {
            handleInputChange('tagsInput', e.target.value)
            handleInputChange('tags', e.target.value.split(',').map(t => t.trim()).filter(t => t))
          }}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="react, tutorial, beginner (comma separated)"
        />
      </div>
    </div>
  )

  const renderCodeSnippetForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter snippet title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={2}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="Describe your code snippet"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Language *
          </label>
          <select
            value={formData.language || ''}
            onChange={(e) => handleInputChange('language', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
            required
          >
            <option value="">Select language</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Python">Python</option>
            <option value="Java">Java</option>
            <option value="C++">C++</option>
            <option value="Go">Go</option>
            <option value="Rust">Rust</option>
            <option value="PHP">PHP</option>
            <option value="CSS">CSS</option>
            <option value="HTML">HTML</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Difficulty
          </label>
          <select
            value={formData.difficulty || 'beginner'}
            onChange={(e) => handleInputChange('difficulty', e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Code *
        </label>
        <textarea
          value={formData.code || ''}
          onChange={(e) => handleInputChange('code', e.target.value)}
          rows={8}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none font-mono text-sm"
          placeholder="// Enter your code here"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <input
          type="text"
          value={formData.tagsInput || ''}
          onChange={(e) => {
            handleInputChange('tagsInput', e.target.value)
            handleInputChange('tags', e.target.value.split(',').map(t => t.trim()).filter(t => t))
          }}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="react, hooks, utility (comma separated)"
        />
      </div>
    </div>
  )

  const renderFeedPostForm = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Post Type *
        </label>
        <select
          value={formData.type || 'text'}
          onChange={(e) => handleInputChange('type', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
        >
          <option value="text">Text Post</option>
          <option value="code">Code Post</option>
          <option value="link">Link Post</option>
          <option value="image">Image Post</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Title *
        </label>
        <input
          type="text"
          value={formData.title || ''}
          onChange={(e) => handleInputChange('title', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="Enter post title"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Content *
        </label>
        <textarea
          value={formData.content || ''}
          onChange={(e) => handleInputChange('content', e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none"
          placeholder="What's on your mind?"
          required
        />
      </div>

      {formData.type === 'code' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code Language
            </label>
            <select
              value={formData.codeLanguage || ''}
              onChange={(e) => handleInputChange('codeLanguage', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
            >
              <option value="">Select language</option>
              <option value="JavaScript">JavaScript</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="C++">C++</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Code Content
            </label>
            <textarea
              value={formData.codeContent || ''}
              onChange={(e) => {
                handleInputChange('codeContent', e.target.value)
                handleInputChange('code', {
                  language: formData.codeLanguage,
                  content: e.target.value
                })
              }}
              rows={6}
              className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all resize-none font-mono text-sm"
              placeholder="// Enter your code here"
            />
          </div>
        </div>
      )}

      {formData.type === 'link' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Link URL
          </label>
          <input
            type="url"
            value={formData.linkUrl || ''}
            onChange={(e) => {
              handleInputChange('linkUrl', e.target.value)
              handleInputChange('link', {
                url: e.target.value,
                title: formData.title,
                description: formData.content
              })
            }}
            className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
            placeholder="https://example.com"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <input
          type="text"
          value={formData.tagsInput || ''}
          onChange={(e) => {
            handleInputChange('tagsInput', e.target.value)
            handleInputChange('tags', e.target.value.split(',').map(t => t.trim()).filter(t => t))
          }}
          className="w-full px-4 py-3 border border-gray-300 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50 dark:bg-dark-700 transition-all"
          placeholder="javascript, tutorial, tips (comma separated)"
        />
      </div>
    </div>
  )

  if (!isOpen) return null

  const Icon = getIcon()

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
          className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getColor()}`}>
                <Icon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">{getTitle()}</h2>
                <p className="text-white/80">Add a new {type} to your profile</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              {type === 'project' && renderProjectForm()}
              {type === 'activity' && renderActivityForm()}
              {type === 'achievement' && renderAchievementForm()}
              {type === 'codeClip' && renderCodeClipForm()}
              {type === 'codeSnippet' && renderCodeSnippetForm()}
              {type === 'feedPost' && renderFeedPostForm()}

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-6 mt-6 border-t border-gray-200 dark:border-dark-700">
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
                    `Add ${type.charAt(0).toUpperCase() + type.slice(1)}`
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