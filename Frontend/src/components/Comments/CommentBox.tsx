'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Send, X } from 'lucide-react'
import { useAuth } from '../providers/AuthProvider'

interface CommentBoxProps {
  onSubmit: (content: string) => Promise<void>
  onCancel?: () => void
  placeholder?: string
  submitText?: string
  initialValue?: string
  autoFocus?: boolean
  parentAuthor?: string
}

export default function CommentBox({ 
  onSubmit, 
  onCancel, 
  placeholder = "Write a comment...", 
  submitText = "Comment",
  initialValue = "",
  autoFocus = false,
  parentAuthor
}: CommentBoxProps) {
  const [content, setContent] = useState(initialValue)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isFocused, setIsFocused] = useState(autoFocus)
  const { user } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim() || isSubmitting) return
    
    setIsSubmitting(true)
    try {
      await onSubmit(content.trim())
      setContent('')
      setIsFocused(false)
    } catch (error) {
      console.error('Failed to submit comment:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setContent(initialValue)
    setIsFocused(false)
    onCancel?.()
  }

  if (!user) {
    return (
      <div className="text-center py-4 px-6 bg-gray-50 dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700">
        <p className="text-gray-600 dark:text-gray-400">
          Please <a href="/login" className="text-primary-500 hover:underline">log in</a> to comment.
        </p>
      </div>
    )
  }

  return (
    <motion.form 
      layout
      onSubmit={handleSubmit} 
      className="space-y-3"
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="flex space-x-3">
        {/* User Avatar */}
        <img
          src={user.avatar || "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400"}
          alt={user.name || "User"}
          className="w-10 h-10 rounded-full flex-shrink-0 object-cover"
        />

        {/* Comment Input */}
        <div className="flex-1">
          {parentAuthor && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
              Replying to <span className="font-medium text-gray-700 dark:text-gray-300">@{parentAuthor}</span>
            </p>
          )}
          
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder={placeholder}
            rows={isFocused ? 3 : 1}
            autoFocus={autoFocus}
            disabled={isSubmitting}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all resize-none placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
            maxLength={1000}
          />
          
          {content.length > 900 && (
            <div className="text-xs text-gray-500 mt-1">
              {1000 - content.length} characters remaining
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      {(isFocused || content.trim()) && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="flex items-center justify-end space-x-3 ml-11"
        >
          {onCancel && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          )}
          
          <button
            type="submit"
            disabled={!content.trim() || isSubmitting}
            className="btn-primary flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>{isSubmitting ? 'Posting...' : submitText}</span>
          </button>
        </motion.div>
      )}
    </motion.form>
  )
}