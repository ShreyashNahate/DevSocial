"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SearchBar, { SearchFilters } from "../../../components/Search/SearchBar";
import SearchResults from "../../../components/Search/SearchResults";
import { useSearchResults } from "../../../hooks/useSearchResults";
import { stat } from "fs";
import { getSearchStats } from "../../../utils/api";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({
    type: "all",
    tags: [],
    language: "all",
    sortBy: "relevance",
    dateRange: "all",
  });

  const { results, loading, totalResults, search } = useSearchResults();
  const [stats, setStats] = useState({
    users: 0,
    feedPosts: 0,
    codeClips: 0,
    codeSnippets: 0,
  });

  useEffect(() => {
    getSearchStats()
      .then(setStats)
      .catch((err) => console.error("Stats fetch failed:", err));
  }, []);

  const handleSearch = (searchQuery: string, searchFilters: SearchFilters) => {
    setQuery(searchQuery);
    setFilters(searchFilters);
    search(searchQuery, searchFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="text-center">
              <h1 className="text-3xl font-bold gradient-text mb-2">
                Search DevSocial
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Find articles, users, videos, and code snippets
              </p>
            </div>

            <SearchBar onSearch={handleSearch} />
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {query ? (
          <SearchResults
            query={query}
            filters={filters}
            results={results as any}
            loading={loading}
            totalResults={totalResults}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <div className="max-w-2xl mx-auto">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Discover Amazing Content
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Search through thousands of articles, tutorials, code snippets,
                and connect with developers worldwide.
              </p>

              {/* Quick Search Categories */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    type: "users",
                    label: "Developers",
                    icon: "🧑‍💻",
                    count: stats.users,
                  },
                  {
                    type: "feedPosts",
                    label: "Posts",
                    icon: "🎬",
                    count: stats.feedPosts,
                  },
                  {
                    type: "codeClips",
                    label: "Code Clips", // More consistent naming
                    icon: "📹", // Video camera (for short clips)
                    count: stats.codeClips,
                  },
                  {
                    type: "codeSnippets",
                    label: "Snippets", // More descriptive
                    icon: "📝", // Memo/note icon (or '✏️' pencil)
                    count: stats.codeSnippets,
                  },
                ].map((category) => (
                  <button
                    key={category.type}
                    onClick={() =>
                      handleSearch("", {
                        ...filters,
                        type: category.type as any,
                      })
                    }
                    className="card p-6 hover:shadow-md transition-all text-center"
                  >
                    <div className="text-3xl mb-2">{category.icon}</div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-1">
                      {category.label}
                    </h3>
                    <p className="text-sm text-gray-500">{category.count}+</p>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
