'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  ExternalLink, 
  Share2, 
  Bookmark,
  Star,
  Trophy,
  Code,
  Zap,
  Globe,
  Navigation,
  Heart
} from 'lucide-react'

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

interface EventCardProps {
  event: Event
  featured?: boolean
}

export default function EventCard({ event, featured = false }: EventCardProps) {
  const [isLiked, setIsLiked] = useState(event.isLiked)
  const [isBookmarked, setIsBookmarked] = useState(event.isBookmarked)
  const [likes, setLikes] = useState(event.likes)

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'hackathon': return Trophy
      case 'webinar': return Zap
      case 'conference': return Globe
      case 'workshop': return Code
      case 'meetup': return Users
      case 'networking': return Users
      default: return Calendar
    }
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case 'hackathon': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
      case 'webinar': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'conference': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'workshop': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'meetup': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400'
      case 'networking': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'intermediate': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'advanced': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const handleLike = () => {
    setIsLiked(!isLiked)
    setLikes(prev => isLiked ? prev - 1 : prev + 1)
  }

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: event.title,
        text: event.description,
        url: window.location.href
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  const Icon = getEventIcon(event.type)

  return (
    <motion.div
      className={`card p-6 hover:shadow-lg transition-all relative overflow-hidden ${
        featured ? 'ring-2 ring-primary-500 ring-opacity-50' : ''
      }`}
      whileHover={{ y: -2 }}
    >
      {featured && (
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 rounded-bl-full" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 rounded-lg ${getEventColor(event.type)}`}>
          <Icon className="h-5 w-5" />
        </div>
        
        <div className="flex items-center space-x-2">
          {featured && (
            <span className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400 px-2 py-1 rounded-full">
              Featured
            </span>
          )}
          {event.distance && (
            <div className="flex items-center space-x-1 text-xs text-gray-500">
              <Navigation className="h-3 w-3" />
              <span>{event.distance}</span>
            </div>
          )}
        </div>
      </div>

      {/* Title and Description */}
      <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
        {event.title}
      </h3>
      
      <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
        {event.description}
      </p>

      {/* Event Details */}
      <div className="space-y-2 text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4" />
          <span>{event.date}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Clock className="h-4 w-4" />
          <span>{event.time} {event.endTime && `- ${event.endTime}`}</span>
        </div>
        
        <div className="flex items-center space-x-2">
          <MapPin className="h-4 w-4" />
          <span className="line-clamp-1">
            {event.location.isVirtual ? 'Virtual Event' : event.location.name}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          <Users className="h-4 w-4" />
          <span>
            {event.participants.count} attending
            {event.participants.max && ` / ${event.participants.max} max`}
          </span>
        </div>
      </div>

      {/* Organizer */}
      <div className="flex items-center space-x-2 mb-4">
        <img
          src={event.organizer.avatar}
          alt={event.organizer.name}
          className="w-6 h-6 rounded-full"
        />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          by {event.organizer.name}
        </span>
        {event.organizer.verified && (
          <div className="w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center">
            <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      {/* Tags and Difficulty */}
      <div className="flex flex-wrap gap-2 mb-4">
        {event.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
          >
            #{tag}
          </span>
        ))}
        {event.difficulty && (
          <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(event.difficulty)}`}>
            {event.difficulty}
          </span>
        )}
      </div>

      {/* Price and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className={`text-sm px-2 py-1 rounded-full ${
            event.price.type === 'free' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
          }`}>
            {event.price.type === 'free' ? 'Free' : `$${event.price.amount}`}
          </span>
          
          {/* Participant Avatars */}
          <div className="flex -space-x-1">
            {event.participants.avatars.slice(0, 3).map((avatar, index) => (
              <img
                key={index}
                src={avatar}
                alt=""
                className="w-6 h-6 rounded-full border-2 border-white dark:border-dark-800"
              />
            ))}
            {event.participants.avatars.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-dark-700 border-2 border-white dark:border-dark-800 flex items-center justify-center">
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  +{event.participants.avatars.length - 3}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleLike}
            className={`p-2 rounded-lg transition-colors ${
              isLiked 
                ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' 
                : 'hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500'
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleBookmark}
            className={`p-2 rounded-lg transition-colors ${
              isBookmarked 
                ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400' 
                : 'hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleShare}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 transition-colors"
          >
            <Share2 className="h-4 w-4" />
          </button>

          {event.registrationUrl && (
            <a
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-sm px-4 py-2 flex items-center space-x-1"
            >
              <span>Join</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </motion.div>
  )
}