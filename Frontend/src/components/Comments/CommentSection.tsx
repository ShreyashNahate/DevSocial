'use client'

import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageCircle, Filter } from 'lucide-react'
import CommentBox from './CommentBox'
import CommentItem from './CommentItem'
import { useAuth } from '../providers/AuthProvider'
import { useComments } from '../../hooks/useComments'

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

interface CommentSectionProps {
  contentType: 'article' | 'video' | 'code' | 'story'
  contentId: string
  initialCommentCount?: number
  onCommentCountChange?: (count: number) => void
}

export default function CommentSection({ 
  contentType, 
  contentId, 
  initialCommentCount = 0,
  onCommentCountChange
}: CommentSectionProps) {
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'oldest'>('newest')
  const { user } = useAuth()

  const {
    comments,
    addComment,
    updateComment,
    deleteComment,
    likeComment,
    loadReplies,
    loading,
    submitting,
    error,
  } = useComments({ contentType, contentId });
  
  // Use useEffect to notify the parent component (NewsCard) of comment count changes
  useEffect(() => {
    if (onCommentCountChange) {
      onCommentCountChange(comments.length);
    }
  }, [comments.length, onCommentCountChange]); // Re-run when comments.length or onCommentCountChange changes

  const handleAddComment = async (content: string) => {
    if (!user) {
      console.warn("User not authenticated. Cannot add comment.");
      return;
    }
    await addComment(content);
  }

  const handleReply = async (parentId: string, content: string) => {
    if (!user) {
      console.warn("User not authenticated. Cannot add reply.");
      return;
    }
    await addComment(content, parentId);
  };
  

  const handleEdit = async (commentId: string, content: string) => {
    await updateComment(commentId, content)

  }

  const handleDelete = async (commentId: string) => {
    await deleteComment(commentId)
  }

  const handleLike = async (commentId: string) => {
    await likeComment(commentId)
  }

  const handleLoadReplies = async (commentId: string) => {
    await loadReplies(commentId)
  }

  // Client-side sorting for comments
  const sortedComments = useMemo(() => {
    const sortFn = (a: Comment, b: Comment) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'popular':
          return b.likes - a.likes;
        default:
          return 0;
      }
    };
    return [...comments].sort(sortFn);
  }, [comments, sortBy]);

  return (
    <div className="comment-section bg-white dark:bg-dark-800 rounded-xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Comments ({comments.length})
        </h3>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'oldest')}
            className="bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="popular">Popular</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-300">
            <Filter className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Add Comment Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <CommentBox
          onSubmit={handleAddComment}
          placeholder="Share your thoughts..."
        />
      </motion.div>

      {/* Comments List */}
      <div className="space-y-6">
        {loading && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            Loading comments...
          </div>
        )}

        {!loading && sortedComments.length > 0 ? (
          sortedComments.map((comment, index) => (
            <motion.div
              key={comment.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }} // Stagger animation for comments
            >
              <CommentItem
    key={comment.id}
    comment={comment}
    onReply={handleReply}
    onEdit={handleEdit}
    onDelete={handleDelete} // 👈 Pass the handleDelete function
    onLike={handleLike}
    onLoadReplies={handleLoadReplies}
// 👈 Pass the current user's ID
  />
            </motion.div>
          ))
        ) : !loading && (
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

      {error && (
        <p className="text-sm text-red-500 text-center mt-6">⚠️ {error}</p>
      )}
    </div>
  )
}
