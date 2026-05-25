'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, X, Clock, TrendingUp } from 'lucide-react'
import { useSearchData } from '../../hooks/useSearchData'

interface SearchBarProps {
  onSearch?: (query: string, filters: SearchFilters) => void
}

export interface SearchFilters {
  type: 'all' | 'articles' | 'users' | 'videos' | 'code'
  tags: string[]
  language: string
  sortBy: 'relevance' | 'date' | 'popularity'
  dateRange: 'all' | 'day' | 'week' | 'month' | 'year'
}

const defaultFilters: SearchFilters = {
  type: 'all',
  tags: [],
  language: 'all',
  sortBy: 'relevance',
  dateRange: 'all'
}



export default function SearchBar({ onSearch }: SearchBarProps) {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters)
  const [showFilters, setShowFilters] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  
  const searchRef = useRef<HTMLDivElement>(null)
  const { suggestions, recentSearches, trendingTags } = useSearchData(query)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false)
        setShowFilters(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Add to your component for better mobile touch handling
useEffect(() => {
  const handleTouchOutside = (event: TouchEvent) => {
    if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
      setShowSuggestions(false)
      setShowFilters(false)
    }
  }

  document.addEventListener('touchstart', handleTouchOutside)
  return () => document.removeEventListener('touchstart', handleTouchOutside)
}, [])

  const handleSearch = async () => {
    if (!query.trim()) return
    
    setIsSearching(true)
    setShowSuggestions(false)
    
    try {
      onSearch?.(query, filters)
      // Add to recent searches
      const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]')
      const updated = [query, ...recent.filter((s: string) => s !== query)].slice(0, 5)
      localStorage.setItem('recentSearches', JSON.stringify(updated))
    } finally {
      setIsSearching(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const clearFilters = () => {
    setFilters(defaultFilters)
  }

  const hasActiveFilters = JSON.stringify(filters) !== JSON.stringify(defaultFilters)

  return (
    <div ref={searchRef} className="relative w-full max-w-2xl mx-auto">
      {/* Main Search Input */}
     
<div className="relative flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0">
  <div className="relative flex-1 flex items-center">
    <Search className="absolute left-3 h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
    <input
      type="text"
      value={query}
      onChange={(e) => {
        setQuery(e.target.value)
        setShowSuggestions(true)
      }}
      onFocus={() => setShowSuggestions(true)}
      onKeyPress={handleKeyPress}
      placeholder="Search articles, users, code..."
      className="w-full pl-9 sm:pl-12 pr-20 py-2 sm:py-3 text-sm sm:text-base bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
    />
    
    <div className="absolute right-2 flex items-center space-x-1 sm:space-x-2">
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`p-1 sm:p-2 rounded-lg transition-all ${
          showFilters || hasActiveFilters
            ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
            : 'hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500'
        }`}
      >
        <Filter className="h-3 w-3 sm:h-4 sm:w-4" />
      </button>
      
      {isSearching ? (
        <div className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center">
          <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <button
          onClick={handleSearch}
          disabled={!query.trim()}
          className="btn-primary px-3 py-1.5 sm:px-4 sm:py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Search
        </button>
      )}
    </div>
  </div>
</div>

      {/* Search Suggestions */}
      <AnimatePresence>
        {showSuggestions && (query || recentSearches.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl shadow-lg z-50 max-h-96 overflow-y-auto"
          >
            {/* Query Suggestions */}
            {suggestions.length > 0 && (
              <div className="p-4 border-b border-gray-200 dark:border-dark-700">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Suggestions
                </h4>
                <div className="space-y-1">
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(suggestion.text)
                        setShowSuggestions(false)
                      }}
                      className="w-full flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg text-left"
                    >
                      <Search className="h-4 w-4 text-gray-400" />
                      <div className="flex-1">
                        <span className="text-gray-900 dark:text-white">{suggestion.text}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          {suggestion.type} • {suggestion.count} results
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Searches */}
            {recentSearches.length > 0 && !query && (
              <div className="p-4 border-b border-gray-200 dark:border-dark-700">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Recent Searches
                </h4>
                <div className="space-y-1">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(search)
                        setShowSuggestions(false)
                      }}
                      className="w-full flex items-center space-x-3 p-2 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg text-left"
                    >
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-900 dark:text-white">{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Trending Tags */}
            {trendingTags.length > 0 && !query && (
              <div className="p-4">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                  Trending Tags
                </h4>
                <div className="flex flex-wrap gap-2">
                  {trendingTags.map((tag, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setQuery(`#${tag.name}`)
                        setShowSuggestions(false)
                      }}
                      className="flex items-center space-x-1 px-3 py-1 bg-gray-100 dark:bg-dark-700 hover:bg-gray-200 dark:hover:bg-dark-600 rounded-full text-sm transition-colors"
                    >
                      <TrendingUp className="h-3 w-3 text-accent-500" />
                      <span>#{tag.name}</span>
                      <span className="text-xs text-gray-500">({tag.count})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Advanced Filters Panel */}
      <AnimatePresence>
  {showFilters && (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl shadow-lg z-50 p-4 sm:p-6 max-h-[80vh] overflow-y-auto"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Content Type */}
        <div className="col-span-1">
          <label className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
            Content Type
          </label>
          <select
            value={filters.type}
            onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value as any }))}
            className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Content</option>
            <option value="articles">Articles</option>
            <option value="users">Users</option>
            <option value="videos">Videos</option>
            <option value="code">Code Snippets</option>
          </select>
        </div>

        {/* Add similar responsive classes to other filter selects */}
      </div>

      {/* Responsive Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-dark-700">
        <button
          onClick={clearFilters}
          className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-sm order-2 sm:order-1"
        >
          Clear Filters
        </button>
        <div className="flex space-x-3 order-1 sm:order-2">
          <button
            onClick={() => setShowFilters(false)}
            className="btn-secondary flex-1 sm:flex-none text-sm py-2"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              handleSearch()
              setShowFilters(false)
            }}
            className="btn-primary flex-1 sm:flex-none text-sm py-2"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </motion.div>
  )}
</AnimatePresence>
    </div>
  )
}