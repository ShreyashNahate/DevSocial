// hooks/useFollowAPI.ts - Fixed version with better debugging
'use client'

import { useState } from 'react'

interface FollowResponse {
  message: string
  targetUser: {
    followers: number
    following: number
  }
  currentUser: {
    followers: number
    following: number
  }
  isFollowing: boolean
}

interface UserBasic {
  _id: string
  username: string
  name: string
  avatar: string
  bio?: string
}

interface FollowersResponse {
  followers: UserBasic[]
  count: number
}

interface FollowingResponse {
  following: UserBasic[]
  count: number
}

export function useFollowAPI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token')
    console.log('🔐 Auth token exists:', !!token);
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  }

  const followUser = async (targetUserId: string): Promise<FollowResponse | null> => {
    console.log('📤 followUser called with:', targetUserId);
    setLoading(true)
    setError(null)
    
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/follow/follow/${targetUserId}`;
      console.log('📤 Making follow request to:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getAuthHeaders()
      })

      console.log('📤 Follow response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json()
        console.error('📤 Follow error response:', errorData);
        throw new Error(errorData.error || 'Failed to follow user')
      }

      const data = await response.json()
      console.log('📤 Follow success response:', data);
      return data
    } catch (err: any) {
      console.error('📤 Follow catch error:', err);
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const unfollowUser = async (targetUserId: string): Promise<FollowResponse | null> => {
    console.log('📥 unfollowUser called with:', targetUserId);
    setLoading(true)
    setError(null)
    
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/follow/unfollow/${targetUserId}`;
      console.log('📥 Making unfollow request to:', url);
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getAuthHeaders()
      })

      console.log('📥 Unfollow response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json()
        console.error('📥 Unfollow error response:', errorData);
        throw new Error(errorData.error || 'Failed to unfollow user')
      }

      const data = await response.json()
      console.log('📥 Unfollow success response:', data);
      return data
    } catch (err: any) {
      console.error('📥 Unfollow catch error:', err);
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const checkFollowStatus = async (targetUserId: string): Promise<boolean> => {
    console.log('🔍 checkFollowStatus called with:', targetUserId);
    setLoading(true)
    setError(null)
    
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/follow/status/${targetUserId}`;
      console.log('🔍 Making status check request to:', url);
      
      const response = await fetch(url, {
        headers: getAuthHeaders()
      })

      console.log('🔍 Status check response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('🔍 Status check error response:', errorText);
        throw new Error('Failed to check follow status')
      }

      const data = await response.json()
      console.log('🔍 Status check success response:', data);
      return data.isFollowing
    } catch (err: any) {
      console.error('🔍 Status check catch error:', err);
      setError(err.message)
      return false
    } finally {
      setLoading(false)
    }
  }

  const getFollowers = async (userId: string): Promise<FollowersResponse | null> => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/follow/followers/${userId}`)

      if (!response.ok) {
        throw new Error('Failed to get followers')
      }

      const data = await response.json()
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const getFollowing = async (userId: string): Promise<FollowingResponse | null> => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/follow/following/${userId}`)

      if (!response.ok) {
        throw new Error('Failed to get following')
      }

      const data = await response.json()
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    error,
    followUser,
    unfollowUser,
    checkFollowStatus,
    getFollowers,
    getFollowing
  }
}