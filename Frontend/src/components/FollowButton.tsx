// components/FollowButton.tsx
'use client'

import { useState, useEffect } from 'react'
import { useFollowAPI } from '../hooks/useFollowAPI'
import { UserPlus, UserMinus, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface FollowButtonProps {
  targetUserId: string
  currentUserId?: string
  initialFollowState?: boolean
  onFollowChange?: (isFollowing: boolean, followersCount: number) => void
  className?: string
  showText?: boolean
}

export default function FollowButton({
  targetUserId,
  currentUserId,
  initialFollowState = false,
  onFollowChange,
  className = '',
  showText = true
}: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowState)
  const [isHovered, setIsHovered] = useState(false)
  const { followUser, unfollowUser, checkFollowStatus, loading } = useFollowAPI()

  // Don't show follow button if viewing own profile
  const isOwnProfile = currentUserId === targetUserId

  useEffect(() => {
    if (!isOwnProfile && currentUserId) {
      loadFollowStatus()
    }
  }, [targetUserId, currentUserId, isOwnProfile])

  const loadFollowStatus = async () => {
    try {
      const status = await checkFollowStatus(targetUserId)
      setIsFollowing(status)
    } catch (error) {
      console.error('Failed to load follow status:', error)
    }
  }

  const handleFollowToggle = async () => {
    try {
      let result
      if (isFollowing) {
        result = await unfollowUser(targetUserId)
        if (result) {
          setIsFollowing(false)
          toast.success('Unfollowed successfully')
          onFollowChange?.(false, result.targetUser.followers)
        }
      } else {
        result = await followUser(targetUserId)
        if (result) {
          setIsFollowing(true)
          toast.success('Following successfully')
          onFollowChange?.(true, result.targetUser.followers)
        }
      }
    } catch (error) {
      toast.error('Failed to update follow status')
    }
  }

  if (isOwnProfile) {
    return null
  }

  const baseClasses = "inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
  
  const followingClasses = `${baseClasses} bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-red-900/20 dark:hover:text-red-400`
  
  const notFollowingClasses = `${baseClasses} bg-blue-500 text-white hover:bg-blue-600 border border-blue-500`

  return (
    <button
      onClick={handleFollowToggle}
      disabled={loading}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`${isFollowing ? followingClasses : notFollowingClasses} ${className}`}
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin mr-2" />
          {showText && <span>Loading...</span>}
        </>
      ) : isFollowing ? (
        <>
          {isHovered ? (
            <>
              <UserMinus className="h-4 w-4 mr-2" />
              {showText && <span>Unfollow</span>}
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4 mr-2" />
              {showText && <span>Following</span>}
            </>
          )}
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4 mr-2" />
          {showText && <span>Follow</span>}
        </>
      )}
    </button>
  )
}