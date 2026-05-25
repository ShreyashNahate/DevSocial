"use client";

import { useState, useEffect } from "react";

interface CodeClip {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  views: number;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  isLiked: boolean;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const getAuthHeaders = () => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export function useCodeClipsData() {
  const [clips, setClips] = useState<CodeClip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trackedViews, setTrackedViews] = useState<Set<string>>(new Set());

  const fetchClips = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/codeclips`, {
        method: "GET",
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to fetch code clips");
      }
      const data: CodeClip[] = await res.json();
      console.log("Fetched clips:", data);

      // Filter clips with valid videoUrl before setting
      const validClips = data.filter(
        (clip) => clip.videoUrl && clip.videoUrl.trim() !== ""
      );

      setClips(validClips);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
      console.error("Error fetching code clips:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClips();
  }, []);

  const likeClip = async (clipId: string) => {
    // Optimistic update: Update UI immediately
    setClips((prevClips) =>
      prevClips.map((clip) =>
        clip.id === clipId
          ? {
              ...clip,
              isLiked: !clip.isLiked,
              likes: clip.isLiked ? clip.likes - 1 : clip.likes + 1,
            }
          : clip
      )
    );

    try {
      const headers = getAuthHeaders();
      const res = await fetch(
        `${API_BASE_URL}/codeclips/${encodeURIComponent(clipId)}/likes`,
        {
          method: "PATCH",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to like/unlike clip");
      }

      const { isLiked, likes } = await res.json();

      // Reconcile with backend response: Ensure UI matches server state
      setClips((prevClips) =>
        prevClips.map((clip) =>
          clip.id === clipId ? { ...clip, isLiked, likes } : clip
        )
      );
    } catch (err: any) {
      setError(err.message || "Failed to update like status");
      console.error("Error liking clip:", err);
      // Revert optimistic update on error
      setClips((prevClips) =>
        prevClips.map((clip) =>
          clip.id === clipId
            ? {
                ...clip,
                isLiked: !clip.isLiked,
                likes: clip.isLiked ? clip.likes + 1 : clip.likes - 1,
              }
            : clip
        )
      );
    }
  };

  // Track view for a specific clip
  const trackView = async (clipId: string) => {
    // Prevent duplicate view tracking
    if (trackedViews.has(clipId)) {
      console.log("View already tracked for clip:", clipId);
      return;
    }

    try {
      console.log("🔄 Tracking view for clip:", clipId);
      const response = await fetch(`${API_BASE_URL}/codeclips/${clipId}/views`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Mark this clip as tracked to prevent duplicates
        setTrackedViews(prev => new Set(prev).add(clipId));
        
        // Update the clip's view count in local state
        setClips(prevClips =>
          prevClips.map(clip =>
            clip.id === clipId ? { ...clip, views: data.views } : clip
          )
        );
        
        console.log("✅ View tracked successfully. Total views:", data.views);
        return data.views;
      } else {
        console.error("❌ View tracking failed:", response.status);
        throw new Error("Failed to track view");
      }
    } catch (err: any) {
      console.error("❌ Error tracking view:", err);
      setError(err.message || "Failed to track view");
      throw err;
    }
  };

  // Update clip views locally (for optimistic updates)
  const updateClipViews = (clipId: string, newViewCount: number) => {
    setClips(prevClips =>
      prevClips.map(clip =>
        clip.id === clipId ? { ...clip, views: newViewCount } : clip
      )
    );
  };

  // Check if a clip's view has been tracked
  const hasTrackedView = (clipId: string) => {
    return trackedViews.has(clipId);
  };

  return { 
    clips, 
    loading, 
    error, 
    fetchClips, 
    likeClip, 
    trackView,
    updateClipViews,
    hasTrackedView
  };
}