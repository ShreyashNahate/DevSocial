'use client'

import { motion } from 'framer-motion'

interface Skill {
  name: string
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  color: string
}

interface SkillBadgesProps {
  skills?: Skill[]  // make it optional to avoid crash
}

export default function SkillBadges({ skills = [] }: SkillBadgesProps) {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Expert':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      case 'Advanced':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
      case 'Intermediate':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'Beginner':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Skills & Technologies
      </h3>
      <div className="flex flex-wrap gap-3">
        {skills.map((skill, index) => (
          <motion.div
            key={skill.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center space-x-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl px-3 py-2 hover:shadow-md transition-all"
          >
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: skill.color }}
            />
            <span className="font-medium text-gray-900 dark:text-white">
              {skill.name}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${getLevelColor(skill.level)}`}>
              {skill.level}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
