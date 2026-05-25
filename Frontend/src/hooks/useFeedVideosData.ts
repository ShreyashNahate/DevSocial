"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useAuth } from "../components/providers/AuthProvider";

interface VideoClip {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  views: number;
  createdAt: string;
  isLiked?: boolean; // Added for consistency with backend response
}

export const useFeedVideosData = () => {
  const [videos, setVideos] = useState<VideoClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { user } = useAuth();
  const [trackedViews, setTrackedViews] = useState<Set<string>>(new Set());

  // ... your existing fetchVideos and likeVideo functions ...

  // Track view for a specific video
  const trackView = useCallback(async (videoId: string) => {
    // Prevent duplicate view tracking in the same session
    if (trackedViews.has(videoId)) {
      console.log("View already tracked for video:", videoId);
      return;
    }

    try {
      console.log("🔄 Tracking view for video:", videoId);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/feedposts/videos/${videoId}/views`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (response.status === 200) {
        const { views, isNewView } = response.data;
        
        // Mark this video as tracked to prevent duplicates
        setTrackedViews(prev => new Set(prev).add(videoId));
        
        // Update the video's view count in local state
        setVideos(prevVideos =>
          prevVideos.map(video =>
            video.id === videoId 
              ? { ...video, views } 
              : video
          )
        );
        
        console.log("✅ Video view tracked successfully. Total views:", views);
        return views;
      }
    } catch (err) {
      console.error("❌ Error tracking video view:", err);
      // Don't set error state for view tracking failures to avoid disrupting UX
    }
  }, [trackedViews]);

  // Check if a video's view has been tracked
  const hasTrackedView = useCallback((videoId: string) => {
    return trackedViews.has(videoId);
  }, [trackedViews]);


  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/feedposts/videos`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      console.log(response);

      const validVideos = response.data.filter(
        (video: any) =>
          video.videoUrl && typeof video.videoUrl === 'string' && video.videoUrl.trim() !== ''
      );
      
      setVideos(validVideos);
      
    } catch (err: any) {
      console.error("Error fetching feed videos:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user]); // Re-fetch if user changes (e.g., login/logout affects isLiked status)

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const likeVideo = useCallback(
    async (
      videoId: string,
      currentLikes: number,
      isCurrentlyLiked: boolean
    ) => {
      if (!user) {
        console.warn("User not authenticated. Cannot like video.");
        // Optionally, show a toast or redirect to login
        return;
      }

      // Optimistic update
      setVideos((prevVideos) =>
        prevVideos.map((video) =>
          video.id === videoId
            ? {
                ...video,
                likes: isCurrentlyLiked ? currentLikes - 1 : currentLikes + 1,
                isLiked: !isCurrentlyLiked,
              }
            : video
        )
      );

      try {
        await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/feedposts/videos/${videoId}/like`,
          {},
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        // No need to re-fetch all videos if optimistic update is sufficient
      } catch (err) {
        console.error("Error liking video:", err);
        setError(new Error("Failed to like video."));
        // Revert optimistic update on error
        setVideos((prevVideos) =>
          prevVideos.map((video) =>
            video.id === videoId
              ? { ...video, likes: currentLikes, isLiked: isCurrentlyLiked }
              : video
          )
        );
      }
    },
    [user]
  );

  return { 
    videos, 
    loading, 
    error, 
    likeVideo, 
    fetchVideos,
    trackView,           // Add view tracking function
    hasTrackedView       // Add view tracking status check
  };
};