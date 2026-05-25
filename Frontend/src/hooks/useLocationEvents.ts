'use client'

import { useState, useEffect } from 'react'

interface Event {
  id: string
  title: string
  description: string
  type: 'hackathon' | 'webinar' | 'conference' | 'workshop' | 'meetup' | 'networking'
  date: string
  time: string
  endTime?: string
  location: {
    name: string
    address: string
    coordinates: { lat: number; lng: number }
    isVirtual: boolean
  }
  organizer: {
    name: string
    avatar: string
    verified?: boolean
  }
  participants: {
    count: number
    max?: number
    avatars: string[]
  }
  tags: string[]
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  price: {
    type: 'free' | 'paid'
    amount?: number
    currency?: string
  }
  registrationUrl?: string
  status: 'upcoming' | 'ongoing' | 'past'
  featured?: boolean
  distance?: string
  likes: number
  isLiked: boolean
  isBookmarked: boolean
}

export function useLocationEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)

  useEffect(() => {
    // Mock events data based on location
    const mockEvents: Event[] = [
      {
        id: '1',
        title: 'React SF Meetup: Advanced Patterns',
        description: 'Join us for an evening of React best practices, advanced patterns, and networking with fellow developers in the Bay Area.',
        type: 'meetup',
        date: 'Dec 15, 2024',
        time: '6:00 PM',
        endTime: '9:00 PM',
        location: {
          name: 'GitHub HQ',
          address: '88 Colin P Kelly Jr St, San Francisco, CA 94107',
          coordinates: { lat: 37.7749, lng: -122.4194 },
          isVirtual: false
        },
        organizer: {
          name: 'React SF',
          avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=400',
          verified: true
        },
        participants: {
          count: 127,
          max: 200,
          avatars: [
            'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
            'https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=400',
            'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['react', 'javascript', 'frontend', 'networking'],
        difficulty: 'intermediate',
        price: { type: 'free' },
        registrationUrl: 'https://meetup.com/react-sf',
        status: 'upcoming',
        featured: true,
        distance: '2.3 km',
        likes: 89,
        isLiked: false,
        isBookmarked: false
      },
      {
        id: '2',
        title: 'AI/ML Hackathon 2024',
        description: 'Build the future of AI in this 48-hour hackathon. Win prizes worth $50,000 and get mentorship from industry experts.',
        type: 'hackathon',
        date: 'Dec 20-22, 2024',
        time: '9:00 AM',
        endTime: 'Dec 22, 6:00 PM',
        location: {
          name: 'Stanford University',
          address: '450 Serra Mall, Stanford, CA 94305',
          coordinates: { lat: 37.4275, lng: -122.1697 },
          isVirtual: false
        },
        organizer: {
          name: 'Stanford AI Lab',
          avatar: 'https://images.pexels.com/photos/1040880/pexels-photo-1040880.jpeg?auto=compress&cs=tinysrgb&w=400',
          verified: true
        },
        participants: {
          count: 342,
          max: 500,
          avatars: [
            'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400',
            'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['ai', 'machine-learning', 'python', 'tensorflow'],
        difficulty: 'advanced',
        price: { type: 'free' },
        registrationUrl: 'https://stanford-ai-hack.com',
        status: 'upcoming',
        featured: true,
        distance: '45.2 km',
        likes: 567,
        isLiked: true,
        isBookmarked: true
      },
      {
        id: '3',
        title: 'JavaScript Workshop: Modern ES6+',
        description: 'Learn the latest JavaScript features and best practices in this hands-on workshop for intermediate developers.',
        type: 'workshop',
        date: 'Dec 18, 2024',
        time: '10:00 AM',
        endTime: '4:00 PM',
        location: {
          name: 'WeWork SOMA',
          address: '535 Mission St, San Francisco, CA 94105',
          coordinates: { lat: 37.7886, lng: -122.3974 },
          isVirtual: false
        },
        organizer: {
          name: 'JS Academy',
          avatar: 'https://images.pexels.com/photos/1181354/pexels-photo-1181354.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        participants: {
          count: 45,
          max: 60,
          avatars: [
            'https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['javascript', 'es6', 'workshop', 'hands-on'],
        difficulty: 'intermediate',
        price: { type: 'paid', amount: 150, currency: 'USD' },
        registrationUrl: 'https://jsacademy.com/workshop',
        status: 'upcoming',
        distance: '1.8 km',
        likes: 34,
        isLiked: false,
        isBookmarked: false
      },
      {
        id: '4',
        title: 'DevOps Conference 2024',
        description: 'The premier DevOps conference featuring talks on Kubernetes, Docker, CI/CD, and cloud-native technologies.',
        type: 'conference',
        date: 'Jan 10-12, 2025',
        time: '8:00 AM',
        endTime: 'Jan 12, 6:00 PM',
        location: {
          name: 'Moscone Center',
          address: '747 Howard St, San Francisco, CA 94103',
          coordinates: { lat: 37.7840, lng: -122.4014 },
          isVirtual: false
        },
        organizer: {
          name: 'DevOps Foundation',
          avatar: 'https://images.pexels.com/photos/1181263/pexels-photo-1181263.jpeg?auto=compress&cs=tinysrgb&w=400',
          verified: true
        },
        participants: {
          count: 1250,
          max: 2000,
          avatars: [
            'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400',
            'https://images.pexels.com/photos/697509/pexels-photo-697509.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['devops', 'kubernetes', 'docker', 'cloud'],
        difficulty: 'intermediate',
        price: { type: 'paid', amount: 599, currency: 'USD' },
        registrationUrl: 'https://devopsconf2024.com',
        status: 'upcoming',
        featured: true,
        distance: '3.1 km',
        likes: 234,
        isLiked: false,
        isBookmarked: true
      },
      {
        id: '5',
        title: 'Virtual React Native Workshop',
        description: 'Build your first mobile app with React Native. Perfect for web developers looking to expand into mobile development.',
        type: 'webinar',
        date: 'Dec 16, 2024',
        time: '2:00 PM',
        endTime: '5:00 PM',
        location: {
          name: 'Online',
          address: 'Virtual Event',
          coordinates: { lat: 0, lng: 0 },
          isVirtual: true
        },
        organizer: {
          name: 'Mobile Dev Academy',
          avatar: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        participants: {
          count: 89,
          max: 150,
          avatars: [
            'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['react-native', 'mobile', 'workshop', 'virtual'],
        difficulty: 'beginner',
        price: { type: 'paid', amount: 75, currency: 'USD' },
        registrationUrl: 'https://mobiledevacademy.com',
        status: 'upcoming',
        distance: 'Virtual',
        likes: 67,
        isLiked: false,
        isBookmarked: false
      },
      {
        id: '6',
        title: 'Tech Networking Happy Hour',
        description: 'Casual networking event for tech professionals. Great opportunity to meet like-minded developers and share experiences.',
        type: 'networking',
        date: 'Dec 14, 2024',
        time: '6:30 PM',
        endTime: '9:00 PM',
        location: {
          name: 'The View Lounge',
          address: '55 4th St, San Francisco, CA 94103',
          coordinates: { lat: 37.7849, lng: -122.4094 },
          isVirtual: false
        },
        organizer: {
          name: 'SF Tech Network',
          avatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=400'
        },
        participants: {
          count: 156,
          avatars: [
            'https://images.pexels.com/photos/614810/pexels-photo-614810.jpeg?auto=compress&cs=tinysrgb&w=400'
          ]
        },
        tags: ['networking', 'tech', 'social', 'career'],
        price: { type: 'free' },
        registrationUrl: 'https://sftechnetwork.com',
        status: 'upcoming',
        distance: '2.7 km',
        likes: 123,
        isLiked: false,
        isBookmarked: false
      }
    ]

    setEvents(mockEvents)
    setLoading(false)
  }, [])

  const getUserLocation = async (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }
          setUserLocation(location)
          resolve(location)
        },
        (error) => {
          // Fallback to San Francisco coordinates
          const fallbackLocation = { lat: 37.7749, lng: -122.4194 }
          setUserLocation(fallbackLocation)
          resolve(fallbackLocation)
        }
      )
    })
  }

  const nearbyEvents = events.filter(event => 
    !event.location.isVirtual && event.distance && 
    parseFloat(event.distance.split(' ')[0]) <= 10
  )

  const featuredEvents = events.filter(event => event.featured)

  return {
    events,
    loading,
    nearbyEvents,
    featuredEvents,
    getUserLocation,
    userLocation
  }
}