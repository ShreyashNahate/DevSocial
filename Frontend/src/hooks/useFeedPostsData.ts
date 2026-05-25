'use client'

import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { useAuth } from '../components/providers/AuthProvider' // Assuming useAuth is available

interface FeedPost {
  id: string;
  type: 'text' | 'image' | 'code' | 'link';
  title: string;
  content: string;
  code?: { language: string; content: string };
  images?: string[];
  link?: { url: string; title?: string; description?: string; thumbnail?: string };
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  user: { name: string; handle: string; avatar: string };
  isLiked?: boolean;
}

export const useFeedPostsData = () => {
  const [posts, setPosts] = useState<FeedPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)
  const { user } = useAuth() // Get current user for like status

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/feedposts`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}` // Assuming token is stored in localStorage
        }
      })
      const fetchedPosts: FeedPost[] = response.data.map((post: any) => ({
        id: post.id,
        type: post.type,
        title: post.title,
        content: post.content,
        code: post.code,
        images: post.images,
        link: post.link,
        tags: post.tags,
        likes: post.likes,
        comments: post.comments,
        shares: post.shares,
        createdAt: post.createdAt,
        user: post.user,
        isLiked: post.isLiked // This should come from backend
      }))
      setPosts(fetchedPosts)
    } catch (err: any) {
      console.error("Error fetching feed posts:", err)
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [user]) // Re-fetch if user changes (e.g., login/logout affects isLiked)

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const likePost = useCallback(async (postId: string, currentLikes: number, isCurrentlyLiked: boolean) => {
    if (!user) {
      console.warn("User not authenticated. Cannot like post.");
      // Optionally, show a toast or redirect to login
      return;
    }

    // Optimistic update
    setPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? { ...post, likes: isCurrentlyLiked ? currentLikes - 1 : currentLikes + 1, isLiked: !isCurrentlyLiked }
          : post
      )
    );

    try {
      await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/feedposts/${postId}/like`, {}, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      // No need to re-fetch all posts if optimistic update is sufficient
    } catch (err) {
      console.error("Error liking post:", err);
      setError(new Error("Failed to like post."));
      // Revert optimistic update on error
      setPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId
            ? { ...post, likes: currentLikes, isLiked: isCurrentlyLiked }
            : post
        )
      );
    }
  }, [user]);

  return { posts, loading, error, likePost, fetchPosts }
} 