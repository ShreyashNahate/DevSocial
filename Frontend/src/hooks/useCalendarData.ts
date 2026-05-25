'use client'

import { useState, useEffect } from 'react'

interface CalendarEvent {
  id: string
  title: string
  description: string
  date: string
  time: string
  endTime?: string
  type: 'hackathon' | 'webinar' | 'conference' | 'workshop' | 'meetup'
  location: string
  isVirtual: boolean
  organizer: string
  participants?: number
  maxParticipants?: number
  tags: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  price: 'free' | 'paid'
  registrationUrl?: string
  status: 'upcoming' | 'ongoing' | 'past'
  featured?: boolean
}

export function useCalendarData() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Mock data from various platforms
    const mockEvents: CalendarEvent[] = [
      {
        id: '1',
        title: 'HackerEarth Global Hackathon 2024',
        description: 'Build innovative solutions for real-world problems. Win prizes worth $50,000 and get hired by top companies.',
        date: 'Dec 15, 2024',
        time: '10:00 AM',
        endTime: 'Dec 17, 2024 6:00 PM',
        type: 'hackathon',
        location: 'Global',
        isVirtual: true,
        organizer: 'HackerEarth',
        participants: 15420,
        maxParticipants: 50000,
        tags: ['ai', 'blockchain', 'web3', 'mobile'],
        difficulty: 'intermediate',
        price: 'free',
        registrationUrl: 'https://hackerearth.com',
        status: 'upcoming',
        featured: true
      },
      {
        id: '2',
        title: 'React Advanced Patterns Webinar',
        description: 'Learn advanced React patterns including compound components, render props, and custom hooks from industry experts.',
        date: 'Dec 12, 2024',
        time: '2:00 PM',
        endTime: '4:00 PM',
        type: 'webinar',
        location: 'Online',
        isVirtual: true,
        organizer: 'React Community',
        participants: 2340,
        maxParticipants: 5000,
        tags: ['react', 'javascript', 'frontend'],
        difficulty: 'advanced',
        price: 'free',
        registrationUrl: 'https://reactcommunity.org',
        status: 'upcoming',
        featured: true
      },
      {
        id: '3',
        title: 'Unstop Coding Championship',
        description: 'Compete with thousands of developers in this ultimate coding challenge. Test your algorithmic skills and win exciting prizes.',
        date: 'Dec 20, 2024',
        time: '11:00 AM',
        endTime: '6:00 PM',
        type: 'hackathon',
        location: 'Virtual',
        isVirtual: true,
        organizer: 'Unstop',
        participants: 8750,
        maxParticipants: 25000,
        tags: ['algorithms', 'competitive-programming', 'dsa'],
        difficulty: 'intermediate',
        price: 'free',
        registrationUrl: 'https://unstop.com',
        status: 'upcoming'
      },
      {
        id: '4',
        title: 'AI/ML Conference 2024',
        description: 'Join leading AI researchers and practitioners to explore the latest developments in artificial intelligence and machine learning.',
        date: 'Jan 5, 2025',
        time: '9:00 AM',
        endTime: 'Jan 7, 2025 5:00 PM',
        type: 'conference',
        location: 'San Francisco, CA',
        isVirtual: false,
        organizer: 'AI Foundation',
        participants: 1200,
        maxParticipants: 2000,
        tags: ['ai', 'machine-learning', 'deep-learning', 'nlp'],
        difficulty: 'advanced',
        price: 'paid',
        registrationUrl: 'https://aiconf2024.com',
        status: 'upcoming',
        featured: true
      },
      {
        id: '5',
        title: 'Node.js Workshop: Building Scalable APIs',
        description: 'Hands-on workshop covering best practices for building scalable REST APIs with Node.js, Express, and MongoDB.',
        date: 'Dec 18, 2024',
        time: '1:00 PM',
        endTime: '5:00 PM',
        type: 'workshop',
        location: 'Online',
        isVirtual: true,
        organizer: 'Node.js Foundation',
        participants: 450,
        maxParticipants: 1000,
        tags: ['nodejs', 'express', 'mongodb', 'backend'],
        difficulty: 'intermediate',
        price: 'paid',
        registrationUrl: 'https://nodejs.org/workshops',
        status: 'upcoming'
      },
      {
        id: '6',
        title: 'Local JavaScript Meetup',
        description: 'Monthly meetup for JavaScript developers. This month: "Modern JavaScript Features and Best Practices"',
        date: 'Dec 14, 2024',
        time: '6:30 PM',
        endTime: '9:00 PM',
        type: 'meetup',
        location: 'Tech Hub, Downtown',
        isVirtual: false,
        organizer: 'JS Community',
        participants: 85,
        maxParticipants: 150,
        tags: ['javascript', 'networking', 'community'],
        difficulty: 'beginner',
        price: 'free',
        registrationUrl: 'https://meetup.com/js-community',
        status: 'upcoming'
      },
      {
        id: '7',
        title: 'DevOps Best Practices Webinar',
        description: 'Learn about CI/CD pipelines, containerization, and cloud deployment strategies from DevOps experts.',
        date: 'Dec 22, 2024',
        time: '3:00 PM',
        endTime: '5:00 PM',
        type: 'webinar',
        location: 'Online',
        isVirtual: true,
        organizer: 'DevOps Institute',
        participants: 1850,
        maxParticipants: 3000,
        tags: ['devops', 'ci-cd', 'docker', 'kubernetes'],
        difficulty: 'intermediate',
        price: 'free',
        registrationUrl: 'https://devops-institute.com',
        status: 'upcoming'
      },
      {
        id: '8',
        title: 'Blockchain Hackathon 2024',
        description: 'Build the next generation of decentralized applications. Focus on DeFi, NFTs, and Web3 technologies.',
        date: 'Jan 10, 2025',
        time: '12:00 PM',
        endTime: 'Jan 12, 2025 8:00 PM',
        type: 'hackathon',
        location: 'Global',
        isVirtual: true,
        organizer: 'Blockchain Foundation',
        participants: 5200,
        maxParticipants: 15000,
        tags: ['blockchain', 'web3', 'defi', 'nft', 'solidity'],
        difficulty: 'advanced',
        price: 'free',
        registrationUrl: 'https://blockchainhack2024.com',
        status: 'upcoming'
      }
    ]

    setEvents(mockEvents)
    setLoading(false)
  }, [])

  const syncCalendar = async (provider: 'google' | 'outlook') => {
    // Mock calendar sync
    console.log(`Syncing with ${provider} calendar...`)
    return new Promise(resolve => setTimeout(resolve, 1000))
  }

  return { events, loading, syncCalendar }
}