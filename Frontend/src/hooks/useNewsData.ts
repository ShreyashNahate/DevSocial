import { useState, useEffect } from 'react'
import { CATEGORIES } from './categories'
const ITEMS_PER_PAGE = 5

interface Article {
  id: string
  title: string
  summary: string
  source: string
  publishedAt: string
  readTime: string
  category: string
  // tags: string[]
  likes: number
  comments: number
  views: string
  trending?: boolean
  url: string
}

function enrichArticle(article: any, index: number): Article {
  const categoryIds = CATEGORIES.filter(c => c.id !== 'all').map(c => c.id)
  const category = categoryIds[index % categoryIds.length]
// 
  return {
    id: article.url,
    title: article.title,
    summary: article.description || '',
    source: article.source.name,
    publishedAt: new Date(article.publishedAt).toLocaleString(),
    readTime: `${Math.floor(Math.random() * 5) + 3} min read`,
    category,
    // tags: sampleTags[index % sampleTags.length],
    likes: Math.floor(Math.random() * 500),
    comments: Math.floor(Math.random() * 150),
    views: `${(Math.random() * 20 + 5).toFixed(1)}k`,
    trending: Math.random() > 0.7,
    url: article.url,
  }
}

export function useNewsData(category: string) {
  const [news, setNews] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)

  const fetchNews = async (pageNum: number, reset = false) => {
    setLoading(true)
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/news/newsData?category=${category}`);
      const data = await response.json()

      if (data.status !== 'ok') throw new Error('Failed to fetch')

      const enriched = data.articles.map((article: any, i: number) => enrichArticle(article, i))

      const filtered = category === 'all'
        ? enriched
        : enriched.filter(article => article.category === category)

      const startIndex = (pageNum - 1) * ITEMS_PER_PAGE
      const endIndex = startIndex + ITEMS_PER_PAGE
      const pagedNews = filtered.slice(startIndex, endIndex)

      if (reset) {
        setNews(pagedNews)
      } else {
        setNews(prev => [...prev, ...pagedNews])
      }

      setHasMore(endIndex < filtered.length)
    } catch (err) {
      console.error('Error fetching news:', err)
      setHasMore(false)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setPage(1)
    fetchNews(1, true)
  }, [category])

  const loadMore = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1
      setPage(nextPage)
      fetchNews(nextPage)
    }
  }

  return { news, loading, hasMore, loadMore }
}
