'use client'

import { motion } from 'framer-motion'
import { Calendar, GitCommit, Star, MessageCircle, Award } from 'lucide-react'

interface Activity {
  id: string
  type: 'commit' | 'star' | 'comment' | 'achievement'
  title: string
  description: string
  timestamp: string
  metadata?: any
}

interface ActivityTimelineProps {
  activities: Activity[]
}

export default function ActivityTimeline({ activities }: ActivityTimelineProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'commit':
        return GitCommit
      case 'star':
        return Star
      case 'comment':
        return MessageCircle
      case 'achievement':
        return Award
      default:
        return Calendar
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'commit':
        return 'text-green-500 bg-green-100 dark:bg-green-900/20'
      case 'star':
        return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20'
      case 'comment':
        return 'text-blue-500 bg-blue-100 dark:bg-blue-900/20'
      case 'achievement':
        return 'text-purple-500 bg-purple-100 dark:bg-purple-900/20'
      default:
        return 'text-gray-500 bg-gray-100 dark:bg-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {activities.map((activity, index) => {
        const Icon = getActivityIcon(activity.type)
        const colorClasses = getActivityColor(activity.type)
        
        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex space-x-4"
          >
            {/* Timeline Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${colorClasses}`}>
              <Icon className="h-5 w-5" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="card p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {activity.title}
                  </h4>
                  <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                    {activity.timestamp}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {activity.description}
                </p>
                
                {/* Metadata */}
                {activity.metadata && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activity.metadata.tags?.map((tag: string) => (
                      <span
                        key={tag}
                        className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}