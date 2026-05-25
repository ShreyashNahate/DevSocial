'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Heart, 
  Bookmark, 
  Share2, 
  Copy, 
  GitFork, 
  Eye, 
  MessageCircle,
  Star,
  MoreHorizontal,
  Code,
  Calendar,
  User
} from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { useTheme } from '../../hooks/useTheme'
import CommentSection from '../Comments/CommentSection'

interface CodeSnippet {
  id: string
  title: string
  description: string
  code: string
  language: string
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert'
  tags: string[]
  author: {
    id: string
    name: string
    avatar: string
    handle: string
    username: string    // <-- Required here
    verified?: boolean
  }
  
  createdAt: string
  updatedAt?: string
  stats: {
    likes: number
    bookmarks: number
    forks: number
    views: number
    comments: number
  }
  isLiked: boolean
  isBookmarked: boolean
  isForked: boolean
}

interface CodeSnippetCardProps {
  snippet: CodeSnippet
  onLike?: (id: string) => void
  onBookmark?: (id: string) => void
  onFork?: (id: string) => void
  onShare?: (id: string) => void
  onComment?: (id: string) => void
  onClick?: (authorId: string) => void   // <-- ADD THIS
}


export default function CodeSnippetCard({ 
  snippet, 
  onLike, 
  onBookmark, 
  onFork, 
  onShare,
  onComment,
  onClick
}: CodeSnippetCardProps) {
  const [showFullCode, setShowFullCode] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [copied, setCopied] = useState(false)
  const { theme } = useTheme()

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'advanced':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'expert':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const getLanguageColor = (language: string) => {
    const colors = {
      'javascript': '#f7df1e',
      'typescript': '#3178c6',
      'python': '#3776ab',
      'java': '#ed8b00',
      'cpp': '#00599c',
      'rust': '#000000',
      'go': '#00add8',
      'html': '#e34f26',
      'css': '#1572b6',
      'react': '#61dafb'
    }
    return colors[language.toLowerCase() as keyof typeof colors] || '#6b7280'
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }

  const codeLines = snippet.code.split('\n')
  const shouldTruncate = codeLines.length > 10
  const displayCode = showFullCode ? snippet.code : codeLines.slice(0, 10).join('\n')

  return (
    <motion.div
      className="card p-6 hover:shadow-lg transition-all"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {snippet.title}
            </h3>
            <span 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getLanguageColor(snippet.language) }}
            />
            <span className="text-sm text-gray-500">{snippet.language}</span>
          </div>
          
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
            {snippet.description}
          </p>

          {/* Author & Meta */}
          <div className="flex items-center space-x-4 text-sm text-gray-500" onClick={() => onClick?.(snippet.author.username)} >
            <div className="flex items-center space-x-2">
              <img
                src={snippet?.author?.avatar}
                alt={snippet?.author?.name}
                className="w-6 h-6 rounded-full"
              />
              <span>{snippet?.author?.name}</span>
              {snippet?.author?.verified && (
                <div className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center">
                  <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-1">
              <Calendar className="h-3 w-3" />
              <span>{snippet?.createdAt}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Eye className="h-3 w-3" />
              <span>{snippet?.stats?.views}</span>
            </div>
          </div>
        </div>

        {/* Difficulty Badge */}
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(snippet?.difficulty)}`}>
            {snippet.difficulty}
          </span>
          <button className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Code Block */}
      <div className="relative mb-4">
        <div className="absolute top-3 right-3 z-10 flex space-x-2">
          <button
            onClick={handleCopy}
            className="p-2 bg-black/20 hover:bg-black/30 rounded-lg text-white transition-colors"
            title="Copy code"
          >
            {copied ? (
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>

        <div className="rounded-xl overflow-hidden">
          <SyntaxHighlighter
            language={snippet.language}
            style={theme === 'dark' ? vscDarkPlus : vs}
            customStyle={{
              margin: 0,
              padding: '1rem',
              fontSize: '14px',
              lineHeight: '1.5',
              maxHeight: showFullCode ? 'none' : '300px',
              overflow: 'hidden'
            }}
            showLineNumbers
          >
            {displayCode}
          </SyntaxHighlighter>
        </div>

        {/* Show More/Less Button */}
        {shouldTruncate && (
          <button
            onClick={() => setShowFullCode(!showFullCode)}
            className="w-full mt-2 py-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            {showFullCode ? 'Show Less' : `Show More (${codeLines.length - 10} more lines)`}
          </button>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4">
        {snippet.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs hover:bg-gray-200 dark:hover:bg-dark-600 cursor-pointer transition-colors"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onLike?.(snippet.id)}
            className={`flex items-center space-x-1 transition-colors ${
              snippet.isLiked 
                ? 'text-red-500 hover:text-red-600' 
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Heart className={`h-4 w-4 ${snippet?.isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm">{snippet?.stats?.likes}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="text-sm">{snippet?.stats?.comments}</span>
          </button>

          {/* <button
            onClick={() => onFork?.(snippet?.id)}
            className={`flex items-center space-x-1 transition-colors ${
              snippet.isForked 
                ? 'text-blue-500 hover:text-blue-600' 
                : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <GitFork className="h-4 w-4" />
            <span className="text-sm">{snippet?.stats?.forks}</span>
          </button> */}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onBookmark?.(snippet?.id)}
            className={`p-2 rounded-lg transition-colors ${
              snippet.isBookmarked 
                ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400' 
                : 'hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${snippet?.isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={() => onShare?.(snippet?.id)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 transition-colors"
          >
            <Share2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-6 pt-6 border-t border-gray-200 dark:border-dark-700"
        >
          <CommentSection
            contentType="code"
            contentId={snippet.id}
            initialCommentCount={snippet?.stats?.comments}
          />
        </motion.div>
      )}
    </motion.div>
  )
}