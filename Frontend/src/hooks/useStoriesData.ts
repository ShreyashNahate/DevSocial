'use client'

import { useState, useEffect } from 'react'
import axios from 'axios';
import { Story, GroupedStoryUser } from '../utils/story';


export function useStoriesData() {
  const [groupedStories, setGroupedStories] = useState<GroupedStoryUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchStories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get<Story[]>(`${process.env.NEXT_PUBLIC_API_URL}/stories`, {
        headers: getAuthHeaders(),
        withCredentials: true,
      });
      
      const storiesMap = new Map<string, GroupedStoryUser>();
      response.data.forEach(story => {
        if (!storiesMap.has(story.author.id)) {
          storiesMap.set(story.author.id, {
            author: story.author,
            stories: []
          });
        }
        storiesMap.get(story.author.id)?.stories.push(story);
      });

      setGroupedStories(Array.from(storiesMap.values()));
    } catch (err) {
      console.error('Failed to fetch stories:', err);
      
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError('Please login to view stories');
          // Optionally: redirect to login page or refresh token
        } else {
          setError(err.response?.data?.message || 'Failed to load stories');
        }
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  // Function to refetch stories if needed
  const refetch = () => {
    fetchStories();
  };

  // Function to update a specific story
  const updateStory = (storyId: string, updates: Partial<Story>) => {
    setGroupedStories(prev => 
      prev.map(userGroup => ({
        ...userGroup,
        stories: userGroup.stories.map(story =>
          story.id === storyId ? { ...story, ...updates } : story
        )
      }))
    );
  };

  // Function to add a new story
  const addStory = (newStory: Story) => {
    setGroupedStories(prev => {
      const newGroupedStories = [...prev];
      const authorGroupIndex = newGroupedStories.findIndex(
        group => group.author.id === newStory.author.id
      );

      if (authorGroupIndex !== -1) {
        // Add to existing author's stories
        newGroupedStories[authorGroupIndex].stories.unshift(newStory);
      } else {
        // Create new author group
        newGroupedStories.unshift({
          author: newStory.author,
          stories: [newStory]
        });
      }

      return newGroupedStories;
    });
  };

  return { 
    groupedStories, 
    loading, 
    error, 
    refetch, 
    setGroupedStories,
    updateStory,
    addStory
  };
}