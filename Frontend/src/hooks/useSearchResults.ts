'use client'

import { useState } from 'react'
import { SearchFilters } from '../components/Search/SearchBar'

interface SearchResult {
  id: string
  type: 'article' | 'user' | 'video' | 'code'
  title: string
  description: string
  author?: {
    name: string
    avatar: string
    handle: string
  }
  location:string,
  metadata: {
    date: string
    views?: number
    likes?: number
    comments?: number
    language?: string
    tags: string[]
  }
  thumbnail?: string
  url: string
}

export function useSearchResults() {
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [totalResults, setTotalResults] = useState(0)

  const search = async (query: string, filters: SearchFilters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        query,
        type: filters.type,
        language: filters.language,
        sortBy: filters.sortBy,
      });
  
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/search?${params.toString()}`);
      const data = await res.json();
  
      setResults(data.results);
      // console.log(data.results);
      
      setTotalResults(data.total);
    } catch (err) {
      console.error('Search failed:', err);
      setResults([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };
  

  return { results, loading, totalResults, search }
}