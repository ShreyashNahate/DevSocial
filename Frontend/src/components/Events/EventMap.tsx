'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Navigation } from 'lucide-react'

interface Event {
  id: string
  title: string
  location: {
    coordinates: { lat: number; lng: number }
    name: string
  }
  type: string
  date: string
}

interface EventMapProps {
  events: Event[]
  userLocation: { lat: number; lng: number } | null
}

export default function EventMap({ events, userLocation }: EventMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // In a real implementation, you would initialize a map here
    // using Google Maps, Mapbox, or another mapping service
    console.log('Initializing map with events:', events)
    console.log('User location:', userLocation)
  }, [events, userLocation])

  return (
    <div className="relative w-full h-full bg-gray-100 dark:bg-dark-800 rounded-2xl overflow-hidden">
      {/* Map Placeholder */}
      <div 
        ref={mapRef}
        className="w-full h-full flex items-center justify-center"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e5e7eb' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      >
        <div className="text-center">
          <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Interactive Map
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Map integration coming soon! This will show all events on an interactive map.
          </p>
          <div className="text-sm text-gray-500">
            Found {events.length} events in your area
          </div>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-lg shadow-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
          <span className="text-lg">+</span>
        </button>
        <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-lg shadow-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
          <span className="text-lg">-</span>
        </button>
        <button className="w-10 h-10 bg-white dark:bg-dark-800 rounded-lg shadow-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
          <Navigation className="h-4 w-4" />
        </button>
      </div>

      {/* Event Markers Preview */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="bg-white dark:bg-dark-800 rounded-lg p-4 shadow-lg">
          <h4 className="font-medium text-gray-900 dark:text-white mb-2">
            Events on Map ({events.length})
          </h4>
          <div className="flex space-x-2 overflow-x-auto">
            {events.slice(0, 5).map((event) => (
              <motion.div
                key={event.id}
                className="flex-shrink-0 w-32 p-2 bg-gray-50 dark:bg-dark-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-xs font-medium text-gray-900 dark:text-white line-clamp-2 mb-1">
                  {event.title}
                </div>
                <div className="text-xs text-gray-500">{event.date}</div>
              </motion.div>
            ))}
            {events.length > 5 && (
              <div className="flex-shrink-0 w-16 p-2 bg-gray-50 dark:bg-dark-700 rounded-lg flex items-center justify-center">
                <span className="text-xs text-gray-500">+{events.length - 5}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}