'use client';

import { useState, useEffect, useCallback } from 'react';

interface Comment {
  id: string;
  content: string;
  author: {
    userId: string;
    name: string;
    avatar: string;
    handle: string;
    verified?: boolean;
  };
  createdAt: string;
  updatedAt?: string;
  likes: number;
  isLiked: boolean;
  replyCount: number;
  replies: Comment[];
  parentId?: string;
  isEdited: boolean;
  depth: number;
}

interface UseCommentsOptions {
  contentType: 'article' | 'video' | 'code' | 'story';
  contentId: string;
  contentAuthorId?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const getAuthHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

export function useComments({ contentType, contentId }: UseCommentsOptions) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendNotification = async (notificationData: any) => {
    try {
      await fetch(`${API_BASE_URL}/notifications`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(notificationData),
      });
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  };

  // Helper function to recursively find and update a comment in the nested structure
  const findAndUpdateComment = useCallback((
    commentsArr: Comment[],
    targetId: string,
    updateFn: (comment: Comment) => Comment
  ): Comment[] => {
    return commentsArr.map(comment => {
      if (comment.id === targetId) {
        return updateFn(comment);
      }
      if (comment.replies && comment.replies.length > 0) {
        return {
          ...comment,
          replies: findAndUpdateComment(comment.replies, targetId, updateFn)
        };
      }
      return comment;
    });
  }, []);

  // Helper function to recursively find and remove a comment
  const findAndRemoveComment = useCallback((
    commentsArr: Comment[],
    targetId: string
  ): Comment[] => {
    return commentsArr.filter(comment => {
      if (comment.id === targetId) {
        return false; // Remove this comment
      }
      if (comment.replies && comment.replies.length > 0) {
        const updatedReplies = findAndRemoveComment(comment.replies, targetId);
        if (updatedReplies.length !== comment.replies.length) {
          // If replies were removed, update replyCount
          return {
            ...comment,
            replies: updatedReplies,
            replyCount: comment.replyCount - (comment.replies.length - updatedReplies.length)
          };
        }
      }
      return true; // Keep this comment
    });
  }, []);

  const fetchComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/comments/${contentType}/${encodeURIComponent(contentId)}`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to fetch comments');
      }
      const data: Comment[] = await res.json();
      setComments(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [contentType, contentId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const addComment = async (content: string, parentId: string | null = null) => {
    setSubmitting(true);
    setError(null);
    let tempId: string | null = null;

    try {
      // Optimistic update
      tempId = `temp-${Date.now()}`; // Assign value here
      const newComment: Comment = {
        id: tempId,
        content,
        author: { // Placeholder author info, will be replaced by actual from backend
          userId: 'temp-user',
          name: 'You',
          avatar: 'https://via.placeholder.com/32', // Or a default user avatar
          handle: 'you',
          verified: false,
        },
        createdAt: new Date().toISOString(),
        likes: 0,
        isLiked: false,
        replyCount: 0,
        replies: [],
        parentId: parentId || undefined,
        isEdited: false,
        depth: parentId ? 1 : 0, // Adjust depth based on parentId
      };

      if (parentId) {
        setComments(prevComments => findAndUpdateComment(prevComments, parentId, (parentComment) => ({
          ...parentComment,
          replies: [...parentComment.replies, { ...newComment, depth: parentComment.depth + 1 }],
          replyCount: parentComment.replyCount + 1, // Increment direct reply count
        })));
      } else {
        setComments(prevComments => [newComment, ...prevComments]); // Add to top for main comments
      }

      const res = await fetch(`${API_BASE_URL}/comments/${contentType}/${encodeURIComponent(contentId)}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ content, parentId }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to add comment');
      }
      const actualComment: Comment = await res.json();

      // Replace optimistic comment with actual comment from backend
      setComments(prevComments => findAndUpdateComment(prevComments, tempId!, () => actualComment));

    } catch (err: any) {
      setError(err.message || 'Failed to add comment');
      // Revert optimistic update on error, only if tempId was actually assigned
      if (tempId) {
        if (parentId) {
          setComments(prevComments => findAndRemoveComment(prevComments, tempId!));
        } else {
          setComments(prevComments => prevComments.filter(c => c.id !== tempId));
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const updateComment = async (commentId: string, content: string) => {
    setSubmitting(true);
    setError(null);
    try {
      // Optimistic update
      const originalComments = comments; // Store current state for potential revert
      setComments(prevComments => findAndUpdateComment(prevComments, commentId, (comment) => ({
        ...comment,
        content,
        isEdited: true,
        updatedAt: new Date().toISOString(),
      })));

      const res = await fetch(`${API_BASE_URL}/comments/${encodeURIComponent(commentId)}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ content }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update comment');
      }
      // No need to process response if optimistic update is sufficient and backend returns same data
    } catch (err: any) {
      setError(err.message || 'Failed to update comment');
      // setComments(originalComments); // Revert on error
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    setSubmitting(true);
    setError(null);
    try {
      // Optimistic update: remove comment and its replies
      const originalComments = comments;
      setComments(prevComments => findAndRemoveComment(prevComments, commentId));

      const res = await fetch(`${API_BASE_URL}/comments/${encodeURIComponent(commentId)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete comment');
      }
      // Backend sends 204 No Content, so no data to process
    } catch (err: any) {
      setError(err.message || 'Failed to delete comment');
      // setComments(originalComments); // Revert on error
    } finally {
      setSubmitting(false);
    }
  };

  const likeComment = async (commentId: string) => {
    setError(null);
    try {
      // Optimistic update
      setComments(prevComments => findAndUpdateComment(prevComments, commentId, (comment) => ({
        ...comment,
        isLiked: !comment.isLiked,
        likes: comment.isLiked ? comment.likes - 1 : comment.likes + 1,
      })));

      const res = await fetch(`${API_BASE_URL}/comments/${encodeURIComponent(commentId)}/like`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to like comment');
      }
      const { isLiked, likes } = await res.json();
      // Reconcile with backend response (optional, but good for consistency)
      setComments(prevComments => findAndUpdateComment(prevComments, commentId, (comment) => ({
        ...comment,
        isLiked,
        likes,
      })));
    } catch (err: any) {
      setError(err.message || 'Failed to like comment');
      // Revert optimistic update on error (fetch comments again or manually revert)
      fetchComments(); // Simpler revert for likes
    }
  };

  // Load replies for a specific comment
  const loadReplies = async (commentId: string) => {
    setLoading(true); // Consider a more granular loading state for replies
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/comments/${encodeURIComponent(commentId)}/replies`, {
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to load replies');
      }
      const newReplies: Comment[] = await res.json();

      setComments(prevComments => findAndUpdateComment(prevComments, commentId, (parentComment) => {
        // Filter out replies that might already exist (e.g., if a new reply was added optimistically)
        const existingReplyIds = new Set(parentComment.replies.map(r => r.id));
        const uniqueNewReplies = newReplies.filter(nr => !existingReplyIds.has(nr.id));

        return {
          ...parentComment,
          replies: [...parentComment.replies, ...uniqueNewReplies].map(reply => ({
            ...reply,
            depth: parentComment.depth + 1, // Ensure correct depth for loaded replies
          })),
          // replyCount should reflect total replies, not just direct ones loaded here.
          // For simplicity, we'll just add the count of newly loaded direct replies.
          // A more robust solution might involve fetching the full reply tree or having backend return total count.
          replyCount: parentComment.replyCount + uniqueNewReplies.length,
        };
      }));
    } catch (err: any) {
      setError(err.message || 'Failed to load replies');
    } finally {
      setLoading(false);
    }
  };

  return {
    comments,
    loading,
    submitting,
    error,
    addComment,
    updateComment,
    deleteComment,
    likeComment,
    loadReplies,
    refetchComments: fetchComments, // Provide a way to manually refetch all comments
  };
}
