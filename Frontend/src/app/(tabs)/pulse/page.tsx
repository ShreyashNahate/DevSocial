"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Clock, ExternalLink, Filter, Zap, ChevronDown } from "lucide-react";
import NewsCard from "../../../components/TechPulse/NewsCard";
import CategoryFilter from "../../../components/TechPulse/CategoryFilter";
import { useNewsData } from "../../../hooks/useNewsData";
import { formatDistanceToNow } from 'date-fns';

type Article = {
  title: string;
  description?: string;
  url: string;
  publishedAt: string;
};


export default function TechPulse() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { news, loading, hasMore, loadMore } = useNewsData(selectedCategory);
  const [articles, setArticles] = useState<Article[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | undefined>(undefined);


  useEffect(() => {
    async function fetchNews() {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/news/topheadlines`);
        const data = await res.json();
        setArticles(data.slice(0, 5));
        setLastUpdated(new Date());
      } catch (e) {
        console.error('Failed to fetch news', e);
      }
    }
  
    fetchNews();
    const intervalId = setInterval(fetchNews, 10 * 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);
  

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header - Mobile Responsive */}
      <div className="pb-3 sticky top-0 z-40 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-4xl mx-auto px-3 md:px-4 py-3 md:py-4">
          <div className="flex flex-col space-y-3 md:space-y-0 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center justify-between md:justify-start">
              <div className="flex items-center space-x-2 md:space-x-3">
                <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg md:rounded-xl flex items-center justify-center">
                  <Zap className="h-4 w-4 md:h-6 md:w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl md:text-2xl font-bold gradient-text">Tech Pulse</h1>
                  <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                    Latest developer news & insights
                  </p>
                </div>
              </div>
              {/* Mobile filter button */}
              <div className="md:hidden">
                <button className="btn-secondary flex items-center gap-1 text-sm px-3 py-2">
                  <Filter className="h-3 w-3" />
                  <span className="hidden sm:inline">Filter</span>
                </button>
              </div>
            </div>
            {/* Desktop filter button */}
            <div className="hidden md:flex justify-center items-center h-full">
              <button className="btn-secondary flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-3 md:px-4 py-4 md:py-6">
        {/* Category Filter */}
        <CategoryFilter
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {/* Lightning Round Summary - Mobile Responsive */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-4 md:p-6 mb-4 md:mb-6"
        >
          <div className="flex flex-col space-y-2 md:space-y-0 md:flex-row md:items-center md:space-x-3 mb-3 md:mb-4">
            <div className="flex items-center space-x-2 md:space-x-3">
              <Zap className="h-4 w-4 md:h-5 md:w-5 text-accent-500" />
              <h2 className="text-base md:text-lg font-semibold">Lightning Round</h2>
            </div>
            <div className="flex items-center text-xs md:text-sm text-gray-500">
              <Clock className="h-3 w-3 md:h-4 md:w-4 mr-1" />
              {lastUpdated
                ? `Updated ${formatDistanceToNow(lastUpdated, { addSuffix: true })}`
                : 'Loading...'}
            </div>
          </div>
          <div className="space-y-2 md:space-y-3">
            {articles.map((article, idx) => (
              <div key={idx} className="flex items-start space-x-2 md:space-x-3">
                <div
                  className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full mt-1.5 md:mt-2 flex-shrink-0 ${
                    idx === 0 ? 'bg-primary-500' : idx === 1 ? 'bg-secondary-500' : 'bg-accent-500'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm line-clamp-2 md:line-clamp-none">
                    <strong className="font-medium">{article.title}</strong>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-500 hover:text-primary-600 ml-1 inline-flex items-center"
                    >
                      <ExternalLink className="h-2.5 w-2.5 md:h-3 md:w-3" />
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* News Feed - Mobile Responsive */}
        <div className="space-y-3 md:space-y-4">
          {news.length > 0 && news.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
            >
              <NewsCard article={article} />
            </motion.div>
          ))}

          {/* Loading State - Mobile Optimized */}
          {loading && (
            <div className="space-y-3 md:space-y-4">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="card p-4 md:p-6 animate-pulse">
                  <div className="flex flex-col space-y-2 md:space-y-3">
                    {/* Header skeleton */}
                    <div className="flex items-center justify-between">
                      <div className="h-3 md:h-4 bg-gray-200 dark:bg-dark-700 rounded w-16 md:w-20" />
                      <div className="h-3 md:h-4 bg-gray-200 dark:bg-dark-700 rounded w-12 md:w-16" />
                    </div>
                    {/* Title skeleton */}
                    <div className="h-4 md:h-5 bg-gray-200 dark:bg-dark-700 rounded w-4/5" />
                    <div className="h-4 md:h-5 bg-gray-200 dark:bg-dark-700 rounded w-3/5" />
                    {/* Content skeleton */}
                    <div className="space-y-1 md:space-y-2">
                      <div className="h-3 md:h-4 bg-gray-200 dark:bg-dark-700 rounded w-full" />
                      <div className="h-3 md:h-4 bg-gray-200 dark:bg-dark-700 rounded w-5/6" />
                      <div className="h-3 md:h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4" />
                    </div>
                    {/* Actions skeleton */}
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex space-x-2">
                        <div className="h-6 md:h-8 bg-gray-200 dark:bg-dark-700 rounded w-12 md:w-16" />
                        <div className="h-6 md:h-8 bg-gray-200 dark:bg-dark-700 rounded w-12 md:w-16" />
                      </div>
                      <div className="h-6 md:h-8 bg-gray-200 dark:bg-dark-700 rounded w-16 md:w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Load More Button - Mobile Responsive */}
          {!loading && hasMore && (
            <motion.div
              className="text-center py-4 md:py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <button
                onClick={loadMore}
                className="btn-primary flex items-center space-x-2 mx-auto text-sm md:text-base px-4 py-2 md:px-6 md:py-3"
              >
                <ChevronDown className="h-3 w-3 md:h-4 md:w-4" />
                <span>Load More Articles</span>
              </button>
            </motion.div>
          )}

          {/* End of Feed - Mobile Responsive */}
          {!loading && !hasMore && news.length > 0 && (
            <motion.div
              className="text-center py-4 md:py-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex flex-col items-center space-y-2">
                <div className="w-12 h-12 bg-gray-100 dark:bg-dark-700 rounded-full flex items-center justify-center">
                  <Zap className="h-6 w-6 text-gray-400" />
                </div>
                <p className="text-sm md:text-base text-gray-500 dark:text-gray-400">
                  You've caught up with the latest tech news!
                </p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}