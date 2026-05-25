'use client'

import { useState, useEffect } from 'react'

interface SearchSuggestion {
  text: string
  type: string
  count: number
}

interface TrendingTag {
  name: string
  count: number
}

export function useSearchData(query: string) {
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([])
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [trendingTags, setTrendingTags] = useState<TrendingTag[]>([])

  useEffect(() => {
    // Load recent searches from localStorage
    const recent = JSON.parse(localStorage.getItem('recentSearches') || '[]')
    setRecentSearches(recent)

    // Mock trending tags
    setTrendingTags([
      { name: 'react', count: 1234 },
      { name: 'javascript', count: 987 },
      { name: 'typescript', count: 756 },
      { name: 'nextjs', count: 543 },
      { name: 'tailwind', count: 432 },
      { name: 'nodejs', count: 321 }
    ])
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([])
      return
    }

    // Simulate API call for suggestions
    const timer = setTimeout(() => {
      const mockSuggestions: SearchSuggestion[] = [
        { text: `${query} tutorial`, type: 'article', count: 45 },
        { text: `${query} examples`, type: 'code', count: 23 },
        { text: `${query} best practices`, type: 'article', count: 18 },
        { text: `${query} documentation`, type: 'article', count: 12 }
      ].filter(s => s.text.toLowerCase().includes(query.toLowerCase()))

      setSuggestions(mockSuggestions)
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  return { suggestions, recentSearches, trendingTags }
}