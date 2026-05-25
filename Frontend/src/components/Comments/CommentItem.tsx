'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, 
  Reply, 
  MoreHorizontal, 
  Flag, 
  Edit, 
  Trash2, 
  ChevronDown, 
  ChevronUp,
  MessageCircle
} from 'lucide-react'
import CommentBox from './CommentBox'
import { useAuth } from '../providers/AuthProvider'
import { formatDistanceToNowStrict } from 'date-fns'

interface Comment {
  id: string
  content: string
  author: {
    userId: string
    name: string
    avatar: string
    handle: string
    verified?: boolean
  }
  createdAt: string
  updatedAt?: string
  likes: number
  isLiked: boolean
  replyCount: number
  replies: Comment[]
  parentId?: string
  isEdited: boolean
  depth: number
}

interface CommentItemProps {
  comment: Comment
  onReply: (parentId: string, content: string) => Promise<void>
  onEdit: (commentId: string, content: string) => Promise<void>
  onDelete: (commentId: string) => Promise<void>
  onLike: (commentId: string) => Promise<void>
  onLoadReplies: (commentId: string) => Promise<void>
  maxDepth?: number
  currentUserId?: string;
}

export default function CommentItem({ 
  comment, 
  onReply, 
  onEdit, 
  onDelete, 
  onLike,
  onLoadReplies,
  maxDepth = 1,
  currentUserId,
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(comment.depth < 1 || comment.replies.length > 0)
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [repliesLoaded, setRepliesLoaded] = useState(comment.replies.length > 0 || comment.replyCount === 0)
  
  const { user } = useAuth()
  const isOwner = user?.id === comment.author.userId
  const hasReplies = comment.replyCount > 0
  const canReply = comment.depth < maxDepth

  const handleReplySubmit = async (content: string) => {
    await onReply(comment.id, content)
    setShowReplyForm(false)
    setShowReplies(true)
    setRepliesLoaded(true)
  }

  const handleEditSubmit = async (content: string) => {
    await onEdit(comment.id, content)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this comment? This will also delete all its replies.')) {
      await onDelete(comment.id)
    }
    setShowDropdown(false)
  }

  const handleLoadRepliesToggle = async () => {
    if (!repliesLoaded && hasReplies) {
      await onLoadReplies(comment.id)
      setRepliesLoaded(true)
    }
    setShowReplies(prev => !prev)
  }

  const timeAgo = formatDistanceToNowStrict(new Date(comment.createdAt), { addSuffix: true })
  const editedTimeAgo = comment.isEdited && comment.updatedAt ? formatDistanceToNowStrict(new Date(comment.updatedAt), { addSuffix: true }) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${comment.depth > 0 ? 'ml-6 border-l-2 border-gray-200 dark:border-dark-700 pl-4' : ''}`}
    >
      <div className="flex space-x-3 mb-4">
        {/* Avatar */}
        <motion.img
          src={comment.author.avatar || "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400"}
          alt={comment.author.name}
          className="w-8 h-8 rounded-full flex-shrink-0 cursor-pointer object-cover"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        />

        {/* Comment Content */}
        <div className="flex-1 min-w-0">
          {/* Author Info */}
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900 dark:text-white">
              {comment.author.name}
            </span>
            <span className="text-sm text-gray-500">@{comment.author.handle}</span>
            {comment.author.verified && (
              <motion.div 
                className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
              >
                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </motion.div>
            )}
            <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto">
              {timeAgo}
              {editedTimeAgo && <span className="ml-1">(edited {editedTimeAgo})</span>}
            </span>
          </div>

          {/* Comment Text or Edit Form */}
          {isEditing ? (
            <CommentBox
              onSubmit={handleEditSubmit}
              onCancel={() => setIsEditing(false)}
              initialValue={comment.content}
              submitText="Save"
              autoFocus
            />
          ) : (
            <p className="text-gray-700 dark:text-gray-300 break-words whitespace-pre-wrap">
              {comment.content}
            </p>
          )}

          {/* Actions */}
          {!isEditing && (
            <div className="flex items-center space-x-4 mt-2 text-gray-500 dark:text-gray-400 text-sm">
              <button
                onClick={() => onLike(comment.id)}
                className={`flex items-center space-x-1 hover:text-primary-500 transition-colors ${comment.isLiked ? 'text-primary-500' : ''}`}
              >
                <Heart className={`h-4 w-4 ${comment.isLiked ? 'fill-current' : ''}`} />
                <span>{comment.likes}</span>
              </button>
              {canReply && (
                <button
                  onClick={() => setShowReplyForm(prev => !prev)}
                  className="flex items-center space-x-1 hover:text-primary-500 transition-colors"
                >
                  <Reply className="h-4 w-4" />
                  <span>Reply</span>
                </button>
              )}
              {(isOwner || user?.role === 'admin') && (
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(prev => !prev)}
                    className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                  <AnimatePresence>
                    {showDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-40 bg-white dark:bg-dark-700 rounded-lg shadow-lg py-1 z-10 border border-gray-200 dark:border-dark-600"
                      >
                        {isOwner && (
                          <>
                            <button
                              onClick={() => { setIsEditing(true); setShowDropdown(false); }}
                              className="flex items-center space-x-2 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-dark-600 w-full text-left"
                            >
                              <Edit className="h-4 w-4" />
                              <span>Edit</span>
                            </button>
                            <button
                              onClick={handleDelete}
                              className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left"
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>Delete</span>
                            </button>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

          {/* Reply Form */}
          <AnimatePresence>
            {showReplyForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <CommentBox
                  onSubmit={handleReplySubmit}
                  onCancel={() => setShowReplyForm(false)}
                  placeholder={`Replying to @${comment.author.handle}...`}
                  submitText="Reply"
                  autoFocus
                  parentAuthor={comment.author.handle}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Replies Section */}
      {hasReplies && (
        <div className="mt-2">
          <button
            onClick={handleLoadRepliesToggle}
            className="flex items-center space-x-2 text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors"
          >
            {showReplies ? (
              <>
                <ChevronUp className="h-4 w-4" />
                <span>Hide {comment.replies.length} Replies</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-4 w-4" />
                <span>View {comment.replyCount} {comment.replyCount === 1 ? 'Reply' : 'Replies'}</span>
              </>
            )}
          </button>

          <AnimatePresence>
            {showReplies && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 space-y-6"
              >
                {comment.replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    onReply={onReply}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onLike={onLike}
                    onLoadReplies={onLoadReplies}
                    maxDepth={maxDepth}
                    currentUserId={currentUserId}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  )
}