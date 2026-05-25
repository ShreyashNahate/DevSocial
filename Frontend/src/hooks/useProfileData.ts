'use client'

import { useState, useEffect } from 'react'

interface Profile {
  name: string
  username: string
  bio: string
  avatar: string
  location: string
  website: string
  joinedDate: string
  socialHandles?: {
    github: string
    leetcode: string
    geeksforgeeks: string
  }
  stats: {
    followers: number
    following: number
    repos: number
    stars: number
    contributions: number
    streak: number
  }
  skills: Array<{
    name: string
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
    color: string
  }>
}

interface Project {
  id: string
  name: string
  description: string
  language: string
  stars: number
  forks: number
  lastUpdated: string
  isPrivate: boolean
  liveUrl?: string
  technologies: string[]
}

interface Activity {
  id: string
  type: 'commit' | 'star' | 'comment' | 'achievement'
  title: string
  description: string
  timestamp: string
  metadata?: any
}

interface Achievement {
  id: string
  title: string
  description: string
  earnedDate: string
  color: string
}

export function useProfileData() {
  const [profile, setProfile] = useState<Profile>({} as Profile);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = () => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsed = JSON.parse(userData);
      const user = parsed;

      const newProfile: Profile = {
        name: user?.name?.trim() || "Anonymous Developer",
        username: user?.username || user?.email?.split('@')[0] || "developer",
        bio: user?.bio || "Passionate developer building amazing things with code. Always learning, always growing.",
        avatar: user?.avatar || "https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400",
        location: user?.location || "San Francisco, CA",
        website: user?.website || "https://github.com",
        joinedDate: user?.dateJoined ? new Date(user.dateJoined).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "January 2024",
        socialHandles: user?.socialHandles || {
          github: "",
          leetcode: "",
          geeksforgeeks: ""
        },
        stats: {
          followers: user?.followers?.length || 1234,
          following: user?.following?.length || 567,
          repos: user?.posts?.length || 42,
          stars: 2890,
          contributions: 1456,
          streak: 127,
        },
        skills: [
          { name: 'JavaScript', level: 'Expert', color: '#F7DF1E' },
          { name: 'React', level: 'Advanced', color: '#61DAFB' },
          { name: 'Node.js', level: 'Advanced', color: '#339933' },
          { name: 'TypeScript', level: 'Intermediate', color: '#3178C6' },
          { name: 'Python', level: 'Intermediate', color: '#3776AB' },
          { name: 'MongoDB', level: 'Intermediate', color: '#47A248' },
        ],
      };

      setProfile(newProfile);
      
      // Mock projects data
      setProjects([
        {
          id: '1',
          name: 'DevSocial Platform',
          description: 'A social platform for developers to connect, share code, and collaborate on projects.',
          language: 'TypeScript',
          stars: 234,
          forks: 45,
          lastUpdated: '2 days ago',
          isPrivate: false,
          liveUrl: 'https://devsocial.dev',
          technologies: ['React', 'Next.js', 'MongoDB', 'Tailwind CSS']
        },
        {
          id: '2',
          name: 'Code Snippet Manager',
          description: 'A tool for organizing and sharing code snippets with syntax highlighting and search.',
          language: 'JavaScript',
          stars: 156,
          forks: 23,
          lastUpdated: '1 week ago',
          isPrivate: false,
          technologies: ['React', 'Express', 'PostgreSQL']
        }
      ]);

      // Mock activities
      setActivities([
        {
          id: '1',
          type: 'commit',
          title: 'Added new authentication system',
          description: 'Implemented JWT-based authentication with refresh tokens',
          timestamp: '2 hours ago'
        },
        {
          id: '2',
          type: 'star',
          title: 'Starred awesome-react repository',
          description: 'Found this amazing collection of React resources',
          timestamp: '1 day ago'
        }
      ]);

      // Mock achievements
      setAchievements([
        {
          id: '1',
          title: 'First Contribution',
          description: 'Made your first open source contribution',
          earnedDate: 'March 2024',
          color: 'bg-green-500'
        },
        {
          id: '2',
          title: 'Code Master',
          description: 'Reached 1000+ lines of code committed',
          earnedDate: 'April 2024',
          color: 'bg-blue-500'
        }
      ]);
    }
  };

  const updateProfile = (updatedProfile: Partial<Profile>) => {
    setProfile(prev => ({ ...prev, ...updatedProfile }));
    
    // Update localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...userData, ...updatedProfile };
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return { profile, projects, activities, achievements, updateProfile };
}