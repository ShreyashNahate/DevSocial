"use client";

import { useState, useEffect } from "react";

interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  code: string;
  language: string;
  difficulty: "beginner" | "intermediate" | "advanced" | "expert";
  tags: string[];
  author: {
    id: string;
    name: string;
    avatar: string;
    handle: string;
    username: string;
    verified?: boolean;
  };
  createdAt: string;
  updatedAt?: string;
  stats: {
    likes: number;
    bookmarks: number;
    forks: number;
    views: number;
    comments: number;
  };
  isLiked: boolean;
  isBookmarked: boolean;
  isForked: boolean;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export function useCodeSnippets() {
  const [snippets, setSnippets] = useState<CodeSnippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trackedViews, setTrackedViews] = useState<Set<string>>(new Set());

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const getCurrentUserId = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
  
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.id;
  };

  const fetchSnippets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/code-snippet`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch code snippets");
      }

      const rawData = await response.json();
      const currentUserId = getCurrentUserId();

      const formattedSnippets: CodeSnippet[] = rawData.map((snippet: any) => ({
        ...snippet,
        stats: {
          likes: snippet.likes ?? 0,
          bookmarks: snippet.bookmarks ?? 0,
          forks: snippet.forks ?? 0,
          views: snippet.views ?? 0,
          comments: snippet.comments ?? 0,
        },
        isLiked: snippet.likedBy?.includes(currentUserId),
        isBookmarked: snippet.bookmarkedBy?.includes(currentUserId),
        isForked: false
      }));

      setSnippets(formattedSnippets);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSnippets();
  }, []);

  // Track view for a specific snippet
  const trackView = async (snippetId: string) => {
    // Prevent duplicate view tracking
    if (trackedViews.has(snippetId)) {
      console.log("View already tracked for snippet:", snippetId);
      return;
    }

    try {
      console.log("🔄 Tracking view for snippet:", snippetId);
      const response = await fetch(`${API_BASE_URL}/code-snippet/${snippetId}/views`, {
        method: "POST",
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Mark this snippet as tracked to prevent duplicates
        setTrackedViews(prev => new Set(prev).add(snippetId));
        
        // Update the snippet's view count in local state
        setSnippets(prevSnippets =>
          prevSnippets.map(snippet =>
            snippet.id === snippetId 
              ? { 
                  ...snippet, 
                  stats: { ...snippet.stats, views: data.views } 
                } 
              : snippet
          )
        );
        
        console.log("✅ Snippet view tracked successfully. Total views:", data.views);
        return data.views;
      } else {
        console.error("❌ Snippet view tracking failed:", response.status);
        throw new Error("Failed to track snippet view");
      }
    } catch (err: any) {
      console.error("❌ Error tracking snippet view:", err);
      setError(err.message || "Failed to track snippet view");
      throw err;
    }
  };

  // Check if a snippet's view has been tracked
  const hasTrackedView = (snippetId: string) => {
    return trackedViews.has(snippetId);
  };

  // Update snippet views locally (for optimistic updates)
  const updateSnippetViews = (snippetId: string, newViewCount: number) => {
    setSnippets(prevSnippets =>
      prevSnippets.map(snippet =>
        snippet.id === snippetId
          ? { 
              ...snippet, 
              stats: { ...snippet.stats, views: newViewCount } 
            }
          : snippet
      )
    );
  };

  const createSnippet = async (snippetData: Partial<CodeSnippet>) => {
    try {
      setError(null);
      const response = await fetch(
        `${API_BASE_URL}/profile/code-snippets`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            ...snippetData,
            stats: {
              likes: 0,
              bookmarks: 0,
              forks: 0,
              views: 0,
              comments: 0,
            },
          }),
        }
      );

      if (!response.ok) throw new Error("Failed to create snippet");
      const newSnippet = await response.json();
      setSnippets((prev) => [newSnippet, ...prev]);
      return newSnippet;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const updateSnippetInteraction = async (
    id: string,
    type: "like" | "bookmark" | "fork"
  ) => {
    try {
      const endpointMap = {
        like: "like",
        bookmark: "bookmark", 
        fork: "fork",
      };

      const response = await fetch(
        `${API_BASE_URL}/code-snippet/${id}/${endpointMap[type]}`,
        {
          method: "PATCH",
          headers: getAuthHeaders(),
        }
      );

      if (!response.ok) throw new Error(`Failed to ${type} snippet`);
      return await response.json();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const likeSnippet = async (id: string) => {
    try {
      const result = await updateSnippetInteraction(id, "like");

      setSnippets((prev) =>
        prev.map((snippet) =>
          snippet.id === id
            ? {
                ...snippet,
                isLiked: result.isLiked,
                stats: {
                  ...snippet.stats,
                  likes: result.likes,
                },
              }
            : snippet
        )
      );
    } catch (err) {
      // Revert on error
      setSnippets((prev) =>
        prev.map((snippet) =>
          snippet.id === id
            ? {
                ...snippet,
                isLiked: !snippet.isLiked,
                stats: {
                  ...snippet.stats,
                  likes: (snippet.stats.likes ?? 0) + (snippet.isLiked ? -1 : 1),
                },
              }
            : snippet
        )
      );
    }
  };

  const bookmarkSnippet = async (id: string) => {
    try {
      const result = await updateSnippetInteraction(id, "bookmark");

      setSnippets((prev) =>
        prev.map((snippet) =>
          snippet.id === id
            ? {
                ...snippet,
                isBookmarked: result.isBookmarked,
                stats: {
                  ...snippet.stats,
                  bookmarks: result.bookmarks,
                },
              }
            : snippet
        )
      );
    } catch (err) {
      console.error("Bookmark failed:", err);
    }
  };

  const forkSnippet = async (id: string) => {
    try {
      const result = await updateSnippetInteraction(id, "fork");

      setSnippets((prev) =>
        prev.map((snippet) =>
          snippet.id === id
            ? {
                ...snippet,
                isForked: result.isForked,
                stats: {
                  ...snippet.stats,
                  forks: result.forks,
                },
              }
            : snippet
        )
      );
    } catch (err) {
      console.error("Fork failed:", err);
    }
  };

  return {
    snippets,
    loading,
    error,
    refetch: fetchSnippets,
    createSnippet,
    likeSnippet,
    bookmarkSnippet,
    forkSnippet,
    trackView,           // Add view tracking function
    hasTrackedView,      // Add view tracking status check
    updateSnippetViews,  // Add view update function
  };
}