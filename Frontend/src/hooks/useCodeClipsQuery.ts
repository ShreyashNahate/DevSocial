"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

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
  views: number;
  createdAt: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  isLiked: boolean;
}

interface LikedByUser {
  id: string;
  name: string;
  username: string;
  avatar: string;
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

// ==================== API FUNCTIONS ====================

async function fetchClips(): Promise<CodeClip[]> {
  const res = await fetch(`${API_BASE_URL}/codeclips`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error || "Failed to fetch code clips");
  }
  
  const data: CodeClip[] = await res.json();
  return data.filter(clip => clip.videoUrl && clip.videoUrl.trim() !== "");
}

async function likeClipAPI(clipId: string): Promise<{ isLiked: boolean; likes: number }> {
  const res = await fetch(`${API_BASE_URL}/codeclips/${encodeURIComponent(clipId)}/likes`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error || "Failed to like/unlike clip");
  }

  return await res.json();
}

async function trackViewAPI(clipId: string): Promise<{ views: number }> {
  const res = await fetch(`${API_BASE_URL}/codeclips/${encodeURIComponent(clipId)}/views`, {
    method: "POST",
    headers: getAuthHeaders(),
  });

  if (!res.ok) {
    throw new Error("Failed to track view");
  }

  return await res.json();
}

async function fetchLikedByUsers(clipId: string, limit = 50, offset = 0): Promise<{ users: LikedByUser[]; total: number; hasMore: boolean }> {
  const res = await fetch(
    `${API_BASE_URL}/codeclips/${encodeURIComponent(clipId)}/liked-by?limit=${limit}&offset=${offset}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch liked by users");
  }

  return await res.json();
}

// ==================== REACT QUERY HOOKS ====================

export function useCodeClipsQuery() {
  return useQuery({
    queryKey: ['codeclips'],
    queryFn: fetchClips,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes cache
  });
}

export function useLikeClipMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: likeClipAPI,
    
    // Optimistic update
    onMutate: async (clipId: string) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['codeclips'] });

      // Snapshot previous value
      const previousClips = queryClient.getQueryData<CodeClip[]>(['codeclips']);

      // Optimistically update
      queryClient.setQueryData<CodeClip[]>(['codeclips'], (old) => {
        if (!old) return old;
        return old.map((clip) =>
          clip.id === clipId
            ? {
                ...clip,
                isLiked: !clip.isLiked,
                likes: clip.isLiked ? clip.likes - 1 : clip.likes + 1,
              }
            : clip
        );
      });

      return { previousClips };
    },
    
    // On error, rollback
    onError: (err, clipId, context) => {
      if (context?.previousClips) {
        queryClient.setQueryData(['codeclips'], context.previousClips);
      }
      console.error("Error liking clip:", err);
    },
    
    // On success, update with server data
    onSuccess: (data, clipId) => {
      queryClient.setQueryData<CodeClip[]>(['codeclips'], (old) => {
        if (!old) return old;
        return old.map((clip) =>
          clip.id === clipId
            ? { ...clip, isLiked: data.isLiked, likes: data.likes }
            : clip
        );
      });
    },
    
    // Always refetch after success or error
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['codeclips'] });
    },
  });
}

export function useTrackViewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: trackViewAPI,
    
    onSuccess: (data, clipId) => {
      // Update clip view count in cache
      queryClient.setQueryData<CodeClip[]>(['codeclips'], (old) => {
        if (!old) return old;
        return old.map((clip) =>
          clip.id === clipId ? { ...clip, views: data.views } : clip
        );
      });
    },
  });
}

export function useLikedByUsersQuery(clipId: string, enabled = false) {
  return useQuery({
    queryKey: ['codeclip-likes', clipId],
    queryFn: () => fetchLikedByUsers(clipId),
    enabled, // Only fetch when explicitly enabled
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// ==================== LEGACY COMPATIBILITY HOOK ====================

export function useCodeClipsData() {
  const { data: clips = [], isLoading: loading, error: queryError } = useCodeClipsQuery();
  const likeMutation = useLikeClipMutation();
  const trackViewMutation = useTrackViewMutation();

  const [error, setError] = useState<string | null>(null);

  const likeClip = async (clipId: string) => {
    try {
      await likeMutation.mutateAsync(clipId);
    } catch (err: any) {
      setError(err.message || "Failed to update like status");
    }
  };

  const trackView = async (clipId: string) => {
    try {
      await trackViewMutation.mutateAsync(clipId);
    } catch (err: any) {
      console.error("Failed to track view:", err);
    }
  };

  // Fetch clips function for manual refetch
  const fetchClips = () => {
    // This is handled automatically by React Query
    return Promise.resolve();
  };

  return { 
    clips, 
    loading, 
    error: error || (queryError?.message ?? null), 
    fetchClips, 
    likeClip,
    trackView
  };
}