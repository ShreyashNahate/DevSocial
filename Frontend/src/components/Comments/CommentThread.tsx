'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, Heart, Reply, MoreHorizontal, Flag, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import CommentForm from './CommentForm'
import { useComments } from '../../hooks/useComments'
import { useAuth } from '../providers/AuthProvider'

interface Comment {
  id: string
  content: string
  author: {
    id: string
    name: string
    avatar: string
    handle: string
    verified?: boolean
  }
  createdAt: string
  updatedAt?: string
  likes: number
  isLiked: boolean
  replies: Comment[]
  parentId?: string
  isEdited: boolean
  depth: number
}

interface CommentThreadProps {
  postId: string
  postType: 'article' | 'video' | 'code' | 'story'
  comments: Comment[]
  onCommentAdd?: (comment: Omit<Comment, 'id' | 'createdAt' | 'likes' | 'isLiked' | 'replies'>) => void
}

interface CommentItemProps {
  comment: Comment
  depth: number
  onReply: (parentId: string) => void
  onEdit: (commentId: string) => void
  onLike: (commentId: string) => void
  onDelete: (commentId: string) => void
  showReplyForm: string | null
  editingComment: string | null
  onCommentAdd?: (comment: Omit<Comment, 'id' | 'createdAt' | 'likes' | 'isLiked' | 'replies'>) => void
  onUpdateComment: (commentId: string, content: string) => void
}

function CommentItem({ 
  comment, 
  depth, 
  onReply, 
  onEdit, 
  onLike, 
  onDelete,
  showReplyForm,
  editingComment,
  onCommentAdd,
  onUpdateComment
}: CommentItemProps) {
  const [showReplies, setShowReplies] = useState(depth < 3) // Auto-expand first 3 levels
  const [showDropdown, setShowDropdown] = useState(false)
  const { user } = useAuth()
  
  const isOwner = user?.id === comment.author.id
  const hasReplies = comment.replies && comment.replies.length > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${depth > 0 ? 'ml-6 border-l-2 border-gray-200 dark:border-dark-700 pl-4' : ''}`}
    >
      <div className="flex space-x-3 mb-4">
        {/* Avatar */}
        <motion.img
          src={comment.author.avatar}
          alt={comment.author.name}
          className="w-8 h-8 rounded-full flex-shrink-0 cursor-pointer"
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
            <span className="text-sm text-gray-500">•</span>
            <span className="text-sm text-gray-500">{comment.createdAt}</span>
            {comment.isEdited && (
              <span className="text-xs text-gray-400">(edited)</span>
            )}
          </div>

          {/* Comment Text */}
          {editingComment === comment.id ? (
            <CommentForm
              initialValue={comment.content}
              onSubmit={async (content) => {
                await onUpdateComment(comment.id, content)
              }}
              
              onCancel={() => onEdit('')}
              placeholder="Edit your comment..."
              submitText="Save"
            />
          ) : (
            <motion.div 
              className="prose prose-sm dark:prose-invert max-w-none mb-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                {comment.content}
              </p>
            </motion.div>
          )}

          {/* Comment Actions */}
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={() => onLike(comment.id)}
              className={`flex items-center space-x-1 text-sm transition-colors ${
                comment.isLiked 
                  ? 'text-red-500 hover:text-red-600' 
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart className={`h-4 w-4 ${comment.isLiked ? 'fill-current' : ''}`} />
              <span>{comment.likes}</span>
            </motion.button>

            <motion.button
              onClick={() => onReply(comment.id)}
              className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Reply className="h-4 w-4" />
              <span>Reply</span>
            </motion.button>

            {hasReplies && (
              <motion.button
                onClick={() => setShowReplies(!showReplies)}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {showReplies ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                <span>{comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}</span>
              </motion.button>
            )}

            {/* More Options */}
            <div className="relative">
              <motion.button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <MoreHorizontal className="h-4 w-4" />
              </motion.button>
              
              <AnimatePresence>
                {showDropdown && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg shadow-lg z-50"
                  >
                    <div className="py-2">
                      {isOwner && (
                        <>
                          <button
                            onClick={() => {
                              onEdit(comment.id)
                              setShowDropdown(false)
                            }}
                            className="w-full flex items-center space-x-2 px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => {
                              onDelete(comment.id)
                              setShowDropdown(false)
                            }}
                            className="w-full flex items-center space-x-2 px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-dark-700 text-red-600 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => setShowDropdown(false)}
                        className="w-full flex items-center space-x-2 px-4 py-2 text-left hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
                      >
                        <Flag className="h-4 w-4" />
                        <span>Report</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Reply Form */}
          <AnimatePresence>
            {showReplyForm === comment.id && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4"
              >
                <CommentForm
                  onSubmit={async(content) => {
                    onCommentAdd?.({
                      content,
                      author: {
                        id: user?.id || 'current-user',
                        name: user?.name || 'Current User',
                        avatar: user?.avatar || 'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400',
                        handle: user?.handle || 'currentuser'
                      },
                      parentId: comment.id,
                      isEdited: false,
                      depth: depth + 1
                    })
                  }}
                  onCancel={() => onReply('')}
                  placeholder={`Reply to ${comment.author.name}...`}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Nested Replies */}
          <AnimatePresence>
            {showReplies && hasReplies && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 space-y-4"
              >
                {comment.replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    depth={depth + 1}
                    onReply={onReply}
                    onEdit={onEdit}
                    onLike={onLike}
                    onDelete={onDelete}
                    showReplyForm={showReplyForm}
                    editingComment={editingComment}
                    onCommentAdd={onCommentAdd}
                    onUpdateComment={onUpdateComment}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Backdrop for dropdown */}
      {showDropdown && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowDropdown(false)}
        />
      )}
    </motion.div>
  )
}

export default function CommentThread({ postId, postType, comments, onCommentAdd }: CommentThreadProps) {
  const [showReplyForm, setShowReplyForm] = useState<string | null>(null)
  const [editingComment, setEditingComment] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'popular'>('popular')
  const { user } = useAuth()
  
  const { likeComment, deleteComment, updateComment } = useComments({
    contentType: 'article',
    contentId: 'abc123',
    // postId: 'xyz456'
  })
  

  const handleReply = (parentId: string) => {
    setShowReplyForm(showReplyForm === parentId ? null : parentId)
  }

  const handleEdit = (commentId: string) => {
    setEditingComment(editingComment === commentId ? null : commentId)
  }

  const handleUpdateComment = (commentId: string, content: string) => {
    updateComment(commentId, content)
    setEditingComment(null)
  }

  const sortedComments = [...comments].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      case 'popular':
        return b.likes - a.likes
      default:
        return 0
    }
  })

  if (!user) {
    return (
      <div className="text-center py-8">
        <MessageCircle className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
        <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          Join the conversation
        </h4>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Sign in to comment and engage with the community
        </p>
        <button className="btn-primary">
          Sign In
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Comments Header */}
      <div className="flex items-center justify-between">
        <motion.h3 
          className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <MessageCircle className="h-5 w-5" />
          <span>{comments.length} Comments</span>
        </motion.h3>

        {/* Sort Options */}
        <motion.select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-1 bg-gray-100 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <option value="popular">Most Popular</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </motion.select>
      </div>

      {/* Add Comment Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <CommentForm
          onSubmit={async(content) => {
            onCommentAdd?.({
              content,
              author: {
                id: user.id,
                name: user.name,
                avatar: user.avatar,
                handle: user.handle
              },
              isEdited: false,
              depth: 0
            })
          }}
          placeholder="Share your thoughts..."
        />
      </motion.div>

      {/* Comments List */}
      <div className="space-y-6">
        {sortedComments.length > 0 ? (
          sortedComments.map((comment, index) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <CommentItem
                comment={comment}
                depth={0}
                onReply={handleReply}
                onEdit={handleEdit}
                onLike={likeComment}
                onDelete={deleteComment}
                showReplyForm={showReplyForm}
                editingComment={editingComment}
                onCommentAdd={onCommentAdd}
                onUpdateComment={handleUpdateComment}
              />
            </motion.div>
          ))
        ) : (
          <motion.div 
            className="text-center py-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <MessageCircle className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No comments yet
            </h4>
            <p className="text-gray-500 dark:text-gray-400">
              Be the first to share your thoughts!
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}