'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Filter, 
  MapPin, 
  Clock, 
  Users, 
  ExternalLink,
  Trophy,
  Code,
  Zap,
  Globe,
  Star
} from 'lucide-react'
import { useCalendarData } from '../../../hooks/useCalendarData'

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

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'list'>('month')
  const [filterType, setFilterType] = useState<'all' | 'hackathon' | 'webinar' | 'conference' | 'workshop' | 'meetup'>('all')
  const [showSyncModal, setShowSyncModal] = useState(false)
  
  const { events, loading, syncCalendar } = useCalendarData()

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'hackathon': return Trophy
      case 'webinar': return Zap
      case 'conference': return Globe
      case 'workshop': return Code
      case 'meetup': return Users
      default: return CalendarIcon
    }
  }

  const getEventColor = (type: string) => {
    switch (type) {
      case 'hackathon': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
      case 'webinar': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'conference': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'workshop': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'meetup': return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const filteredEvents = events.filter(event => 
    filterType === 'all' || event.type === filterType
  )

  const upcomingEvents = filteredEvents.filter(event => event.status === 'upcoming')
  const featuredEvents = upcomingEvents.filter(event => event.featured)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <CalendarIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">Dev Calendar</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Discover hackathons, webinars & tech events
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowSyncModal(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Sync Calendar</span>
              </button>
              
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
                className="px-3 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Events</option>
                <option value="hackathon">Hackathons</option>
                <option value="webinar">Webinars</option>
                <option value="conference">Conferences</option>
                <option value="workshop">Workshops</option>
                <option value="meetup">Meetups</option>
              </select>

              <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-1">
                {['month', 'week', 'list'].length > 0 && ['month', 'week', 'list'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode as any)}
                    className={`px-3 py-1 rounded-md text-sm transition-colors ${
                      viewMode === mode
                        ? 'bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span>Featured Events</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.slice(0, 3).length > 0 && featuredEvents.slice(0, 3).map((event, index) => {
                const Icon = getEventIcon(event.type)
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="card p-6 hover:shadow-lg transition-all relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary-500/10 to-secondary-500/10 rounded-bl-full" />
                    
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-2 rounded-lg ${getEventColor(event.type)}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400 px-2 py-1 rounded-full">
                        Featured
                      </span>
                    </div>

                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {event.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>

                    <div className="space-y-2 text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4" />
                        <span>{event.date} at {event.time}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4" />
                        <span>{event.isVirtual ? 'Virtual Event' : event.location}</span>
                      </div>
                      {event.participants && (
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4" />
                          <span>{event.participants} participants</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {event.tags.slice(0, 3).length > 0 && event.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        event.price === 'free' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
                      }`}>
                        {event.price === 'free' ? 'Free' : 'Paid'}
                      </span>
                      
                      {event.registrationUrl && (
                        <a
                          href={event.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary text-sm px-4 py-2 flex items-center space-x-1"
                        >
                          <span>Register</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}

        {/* Events List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Events */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Upcoming Events
            </h2>
            
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="card p-6 animate-pulse">
                    <div className="flex space-x-4">
                      <div className="w-12 h-12 bg-gray-200 dark:bg-dark-700 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-1/2" />
                        <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-2/3" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.length > 0 && upcomingEvents.map((event, index) => {
                  const Icon = getEventIcon(event.type)
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="card p-6 hover:shadow-md transition-all"
                    >
                      <div className="flex space-x-4">
                        <div className={`p-3 rounded-xl ${getEventColor(event.type)}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                              {event.title}
                            </h3>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              event.price === 'free' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                : 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
                            }`}>
                              {event.price === 'free' ? 'Free' : 'Paid'}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                            {event.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                            <div className="flex items-center space-x-1">
                              <Clock className="h-4 w-4" />
                              <span>{event.date} at {event.time}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>{event.isVirtual ? 'Virtual' : event.location}</span>
                            </div>
                            {event.participants && (
                              <div className="flex items-center space-x-1">
                                <Users className="h-4 w-4" />
                                <span>{event.participants} attending</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex flex-wrap gap-2">
                              {event.tags.slice(0, 3).length > 0 && event.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                            
                            {event.registrationUrl && (
                              <a
                                href={event.registrationUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-primary text-sm px-4 py-2 flex items-center space-x-1"
                              >
                                <span>Register</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                This Month
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Hackathons</span>
                  <span className="font-medium">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Webinars</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Conferences</span>
                  <span className="font-medium">5</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Workshops</span>
                  <span className="font-medium">15</span>
                </div>
              </div>
            </div>

            {/* Popular Tags */}
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                Popular Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {['react', 'javascript', 'ai', 'blockchain', 'python', 'nodejs', 'web3', 'mobile'].length > 0 && ['react', 'javascript', 'ai', 'blockchain', 'python', 'nodejs', 'web3', 'mobile'].map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-400 px-3 py-1 rounded-full cursor-pointer hover:bg-primary-200 dark:hover:bg-primary-900/30 transition-colors"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar Sync Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl w-full max-w-md p-6"
          >
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Sync Your Calendar
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Connect your Google or Outlook calendar to automatically sync dev events.
            </p>
            
            <div className="space-y-3">
              <button className="w-full flex items-center justify-center space-x-3 py-3 border border-gray-300 dark:border-dark-600 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-700 transition-all">
                <div className="w-5 h-5 bg-blue-500 rounded" />
                <span>Connect Google Calendar</span>
              </button>
              
              <button className="w-full flex items-center justify-center space-x-3 py-3 border border-gray-300 dark:border-dark-600 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-700 transition-all">
                <div className="w-5 h-5 bg-orange-500 rounded" />
                <span>Connect Outlook Calendar</span>
              </button>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => setShowSyncModal(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button className="flex-1 btn-primary">
                Connect
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}