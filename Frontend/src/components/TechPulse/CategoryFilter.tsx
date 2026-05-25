'use client'

import { motion } from 'framer-motion'
import { CATEGORIES } from '../../hooks/categories' // Same source

interface CategoryFilterProps {
  selectedCategory: string
  onCategoryChange: (category: string) => void
}

export default function CategoryFilter({ selectedCategory, onCategoryChange }: CategoryFilterProps) {
  return (
    <div className="mb-4 md:mb-6">
      <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map((category) => {
          const isActive = selectedCategory === category.id

          return (
            <motion.button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`px-3 py-2 md:px-4 md:py-2 rounded-xl font-medium whitespace-nowrap transition-all duration-200 text-sm md:text-base ${
                isActive
                  ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400 shadow-sm'
                  : `hover:bg-gray-100 dark:hover:bg-dark-700 ${category.color} hover:shadow-sm`
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {category.label}
              {isActive && (
                <motion.div
                  className="w-1 h-1 bg-primary-500 rounded-full mx-auto mt-1"
                  layoutId="categoryIndicator"
                />
              )}
            </motion.button>
          )
        })}
      </div>
      
      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </div>
  )
}
