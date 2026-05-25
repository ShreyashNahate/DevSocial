'use client'

import { motion } from 'framer-motion'
import { TrendingUp, Users, Star, GitFork } from 'lucide-react'

interface ProfileStatsProps {
  stats?: {
    followers?: number
    following?: number
    repos?: number
    stars?: number
    contributions?: number
    streak?: number
  }
}

export default function ProfileStats({ stats }: ProfileStatsProps) {
  const statItems = [
    { 
      label: 'Followers', 
      value: (stats?.followers ?? 0).toLocaleString(), 
      icon: Users,
      color: 'text-primary-500'
    },
    { 
      label: 'Following', 
      value: (stats?.following ?? 0).toLocaleString(), 
      icon: Users,
      color: 'text-secondary-500' 
    },
    { 
      label: 'Repositories', 
      value: (stats?.repos ?? 0).toLocaleString(), 
      icon: GitFork,
      color: 'text-accent-500' 
    },
    { 
      label: 'Stars Earned', 
      value: (stats?.stars ?? 0).toLocaleString(), 
      icon: Star,
      color: 'text-yellow-500' 
    },
    { 
      label: 'Contributions', 
      value: (stats?.contributions ?? 0).toLocaleString(), 
      icon: TrendingUp,
      color: 'text-green-500' 
    },
    { 
      label: 'Day Streak', 
      value: (stats?.streak ?? 0).toString(), 
      icon: TrendingUp,
      color: 'text-purple-500' 
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
      {statItems.map((item, index) => {
        const Icon = item.icon
        
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card p-4 text-center hover:shadow-md transition-all rounded-lg bg-white dark:bg-gray-800"
          >
            <Icon className={`h-6 w-6 mx-auto mb-2 ${item.color}`} />
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {item.value}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {item.label}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
