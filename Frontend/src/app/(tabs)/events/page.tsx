'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  MapPin, 
  Calendar, 
  Clock, 
  Users, 
  Filter, 
  Search,
  Navigation,
  Star,
  ExternalLink,
  Share2,
  Bookmark,
  Trophy,
  Code,
  Zap,
  Globe,
  Plus
} from 'lucide-react'
import { useLocationEvents } from '../../../hooks/useLocationEvents'
import EventCard from '../../../components/Events/EventCard'
import EventMap from '../../../components/Events/EventMap'
import CreateEventModal from '../../../components/Events/CreateEventModal'

type ViewMode = 'list' | 'map' | 'calendar'
type EventType = 'all' | 'hackathon' | 'webinar' | 'conference' | 'workshop' | 'meetup' | 'networking'

export default function EventsPage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [selectedType, setSelectedType] = useState<EventType>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationName, setLocationName] = useState('Detecting location...')
  
  const { events, loading, nearbyEvents, featuredEvents, getUserLocation } = useLocationEvents()

  useEffect(() => {
    // Get user's location
    const getLocation = async () => {
      try {
        const location = await getUserLocation()
        setUserLocation(location)
        
        // Reverse geocoding to get location name (mock)
        setLocationName('San Francisco, CA')
      } catch (error) {
        console.error('Failed to get location:', error)
        setLocationName('Location unavailable')
      }
    }

    getLocation()
  }, [])

  const eventTypes = [
    { id: 'all', label: 'All Events', icon: Calendar, count: events.length },
    { id: 'hackathon', label: 'Hackathons', icon: Trophy, count: events.filter(e => e.type === 'hackathon').length },
    { id: 'webinar', label: 'Webinars', icon: Zap, count: events.filter(e => e.type === 'webinar').length },
    { id: 'conference', label: 'Conferences', icon: Globe, count: events.filter(e => e.type === 'conference').length },
    { id: 'workshop', label: 'Workshops', icon: Code, count: events.filter(e => e.type === 'workshop').length },
    { id: 'meetup', label: 'Meetups', icon: Users, count: events.filter(e => e.type === 'meetup').length },
    { id: 'networking', label: 'Networking', icon: Users, count: events.filter(e => e.type === 'networking').length }
  ]

  const filteredEvents = events.filter(event => {
    const matchesType = selectedType === 'all' || event.type === selectedType
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesType && matchesSearch
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">Local Events</h1>
                <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                  <Navigation className="h-4 w-4" />
                  <span>{locationName}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Create Event</span>
              </button>
              
              {/* View Mode Toggle */}
              <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-1">
                {[
                  { id: 'list', icon: '☰' },
                  { id: 'map', icon: '🗺️' },
                  { id: 'calendar', icon: '📅' }
                ].length > 0 && [
                  { id: 'list', icon: '☰' },
                  { id: 'map', icon: '🗺️' },
                  { id: 'calendar', icon: '📅' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setViewMode(mode.id as ViewMode)}
                    className={`px-3 py-1 rounded-md text-sm transition-colors ${
                      viewMode === mode.id
                        ? 'bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {mode.icon}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events, locations, or topics..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          {/* Event Type Filters */}
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {eventTypes.length > 0 && eventTypes.map((type) => {
              const Icon = type.icon
              const isActive = selectedType === type.id
              
              return (
                <motion.button
                  key={type.id}
                  onClick={() => setSelectedType(type.id as EventType)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
                      : 'hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-600 dark:text-gray-300'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{type.label}</span>
                  <span className="text-xs bg-gray-200 dark:bg-dark-600 px-2 py-1 rounded-full">
                    {type.count}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Featured Events */}
        {featuredEvents.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center space-x-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <span>Featured Events Near You</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredEvents.slice(0, 3).length > 0 && featuredEvents.slice(0, 3).map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <EventCard event={event} featured />
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Main Content */}
        {viewMode === 'list' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                All Events ({filteredEvents.length})
              </h2>
            </div>
            
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="card p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-1/2 mb-4" />
                    <div className="h-20 bg-gray-200 dark:bg-dark-700 rounded mb-4" />
                    <div className="flex space-x-2">
                      <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-16" />
                      <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-20" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.length > 0 && filteredEvents.map((event, index) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <EventCard event={event} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {viewMode === 'map' && (
          <div className="h-[600px] rounded-2xl overflow-hidden">
            <EventMap events={filteredEvents} userLocation={userLocation} />
          </div>
        )}

        {viewMode === 'calendar' && (
          <div className="card p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Calendar View
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Calendar view coming soon! For now, use the list or map view to explore events.
            </p>
          </div>
        )}
      </div>

      {/* Create Event Modal */}
      {showCreateModal && (
        <CreateEventModal
          onClose={() => setShowCreateModal(false)}
          userLocation={userLocation}
        />
      )}
    </div>
  )
}