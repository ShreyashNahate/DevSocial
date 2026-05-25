'use client'

import { useState } from 'react'

interface ProfileData {
  _id: string  // Added this field
  name: string
  username: string
  bio: string
  avatar: string
  bannerImage?: string
  location: string
  website: string
  skills: Array<{
    name: string
    level: string
    color: string
  }>
  socialHandles: {
    github: string
    leetcode: string
    geeksforgeeks: string
  }
  projects: any[]
  activities: any[]
  achievements: any[]
  codeClips: any[]
  codeSnippets: any[]
  feedPosts: any[]
  stats: any
  followers: string[]  // Array of user IDs
  following: string[]  // Array of user IDs
  systemFollowers: number  // Count for display
  systemFollowing: number  // Count for display
  createdAt: string  // Added for join date
}

export function useProfileAPI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token')
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    }
  }

  const fetchProfile = async (username: string): Promise<ProfileData | null> => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/${username}`, {
        headers: getAuthHeaders()
      })
      console.log(response);
      
      if (!response.ok) {
        throw new Error('Failed to fetch profile')
      }
      const data = await response.json();
      console.log("inside fetchprofile",data);
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }
  
  const updateProfile = async (profileData: Partial<ProfileData>): Promise<ProfileData | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData)
      })

      if (!response.ok) {
        throw new Error('Failed to update profile')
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

  const syncGitHub = async (): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/sync-github`, {
        method: 'POST',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to sync GitHub data')
      } 

      const data = await response.json()
      localStorage.setItem('projects', JSON.stringify(data.user.projects));
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
    }
  }

  // Code Clips API
  const addCodeClip = async (codeClip: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/code-clips`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(codeClip)
      })

      if (!response.ok) {
        throw new Error('Failed to add code clip')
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

  const deleteCodeClip = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/code-clips/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete code clip')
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

  // Code Snippets API
  const addCodeSnippet = async (codeSnippet: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/code-snippets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(codeSnippet)
      })

      if (!response.ok) {
        throw new Error('Failed to add code snippet')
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

  const deleteCodeSnippet = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/code-snippets/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete code snippet')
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

  // Feed Posts API
  const addFeedPost = async (feedPost: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/feed-posts`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(feedPost)
      })

      if (!response.ok) {
        throw new Error('Failed to add feed post')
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

  const deleteFeedPost = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/feed-posts/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete feed post')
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

  // Existing API methods
  const addProject = async (project: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/projects`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(project)
      })

      if (!response.ok) {
        throw new Error('Failed to add project')
      }

      const data = await response.json()
      return data
    } catch (err: any) {
      setError(err.message)
      return null
    } finally {
      setLoading(false)
      syncGitHub();
    }
  }

  const addActivity = async (activity: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/activities`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(activity)
      })

      if (!response.ok) {
        throw new Error('Failed to add activity')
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

  const addAchievement = async (achievement: any): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/achievements`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(achievement)
      })

      if (!response.ok) {
        throw new Error('Failed to add achievement')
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

  const deleteProject = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/projects/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete project')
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

  const deleteActivity = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/activities/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete activity')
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

  const deleteAchievement = async (id: string): Promise<any> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/achievements/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })

      if (!response.ok) {
        throw new Error('Failed to delete achievement')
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
    fetchProfile,
    updateProfile,
    syncGitHub,
    addProject,
    addActivity,
    addAchievement,
    deleteProject,
    deleteActivity,
    deleteAchievement,
    addCodeClip,
    deleteCodeClip,
    addCodeSnippet,
    deleteCodeSnippet,
    addFeedPost,
    deleteFeedPost
  }
}