"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  FileText,
  Play,
  Code,
  Calendar,
  MapPin,
  Star,
  Eye,
  MessageCircle,
  Video
} from "lucide-react";
import { SearchFilters } from "./SearchBar";

interface SearchResult {
  id: string;
  type: "clips" | "user" | "video" | "code";
  title: string;
  description: string;
  author?: {
    name: string;
    avatar: string;
    handle: string;
  };
  location: string;
  metadata: {
    date: string;
    views?: number;
    likes?: number;
    comments?: number;
    language?: string;
    tags: string[];
  };
  thumbnail?: string;
  url: string;
}

interface SearchResultsProps {
  query: string;
  filters: SearchFilters;
  results: SearchResult[];
  loading: boolean;
  totalResults: number;
}

export default function SearchResults({
  query,
  filters,
  results,
  loading,
  totalResults,
}: SearchResultsProps) {
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "clips":
        return Video;
      case "user":
        return User;
      case "video":
        return Play;
      case "code":
        return Code;
      default:
        return FileText;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "clips":
        return "text-blue-500 bg-blue-100 dark:bg-blue-900/20";
      case "user":
        return "text-green-500 bg-green-100 dark:bg-green-900/20";
      case "video":
        return "text-red-500 bg-red-100 dark:bg-red-900/20";
      case "code":
        return "text-purple-500 bg-purple-100 dark:bg-purple-900/20";
      default:
        return "text-gray-500 bg-gray-100 dark:bg-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="card p-6 animate-pulse">
            <div className="flex space-x-4">
              <div className="w-16 h-16 bg-gray-200 dark:bg-dark-700 rounded-lg" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4" />
                <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-1/2" />
                <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-2/3" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (results?.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 dark:bg-dark-800 rounded-full flex items-center justify-center mx-auto mb-4">
          <FileText className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
          No results found
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-4">
          Try adjusting your search terms or filters
        </p>
        <button className="btn-primary">Clear Filters</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Search Results
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {totalResults?.toLocaleString()} results for "{query}"
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode("list")}
            className={`p-2 rounded-lg ${
              viewMode === "list"
                ? "bg-primary-100 text-primary-600"
                : "hover:bg-gray-100 dark:hover:bg-dark-700"
            }`}
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 rounded-lg ${
              viewMode === "grid"
                ? "bg-primary-100 text-primary-600"
                : "hover:bg-gray-100 dark:hover:bg-dark-700"
            }`}
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 6.707 6.293a1 1 0 00-1.414 1.414l4 4a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Results Grid/List */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            : "space-y-4"
        }
      >
        {results?.length > 0 &&
          results.map((result, index) => {
            const Icon = getTypeIcon(result.type);
            const typeColor = getTypeColor(result.type);

            return (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 hover:shadow-lg transition-all cursor-pointer"
                onClick={() => window.open(result.url, "_blank")}
              >
                <div
                  className={
                    viewMode === "grid" ? "space-y-4" : "flex space-x-4"
                  }
                >
                  {/* Thumbnail/Icon */}
                  <div
                    className={
                      viewMode === "grid"
                        ? "w-full h-32"
                        : "w-16 h-16 flex-shrink-0"
                    }
                  >
                    {result.thumbnail ? (
                      <img
                        src={result.thumbnail}
                        alt={result.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <div
                        className={`w-full h-full ${typeColor} rounded-lg flex items-center justify-center`}
                      >
                        <Icon className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    {/* Type Badge */}
                    <div className="flex items-center space-x-2 mb-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${typeColor}`}
                      >
                        <Icon className="h-3 w-3 mr-1" />
                        {result?.type}
                      </span>
                      {result?.metadata?.language && (
                        <span className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                          {result.metadata.language}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {result?.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                      {result?.description}
                    </p>

                    {/* Author (if not user type) */}
                    {result.author && result.type !== "user" && (
                      <div className="flex items-center space-x-2 mb-3">
                        <img
                          src={result?.author?.avatar}
                          alt={result?.author?.name}
                          className="w-6 h-6 rounded-full"
                        />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {result?.author?.name}
                        </span>
                      </div>
                    )}

                    {/* User Info (if user type) */}
                    {result?.type === "user" && (
                      <div className="flex items-center space-x-2 mb-3">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {result?.location}
                        </span>
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {result?.metadata?.tags.slice(0, 3).map((tag, i) => {
                        const tagText =
                          typeof tag === "string" ? tag : `tag-${i}`;
                        return (
                          <span
                            key={tagText}
                            className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                          >
                            #{tagText}
                          </span>
                        );
                      })}

                      {result?.metadata?.tags?.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{result?.metadata?.tags?.length - 3} more
                        </span>
                      )}
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {new Date(result?.metadata?.date).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </span>
                      </div>
                      {result?.metadata?.views && (
                        <div className="flex items-center space-x-1">
                          <Eye className="h-3 w-3" />
                          <span>{result?.metadata?.views.toLocaleString()}</span>
                        </div>
                      )}
                      {result?.metadata?.likes && (
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3" />
                          <span>{result?.metadata?.likes}</span>
                        </div>
                      )}
                      {result.metadata.comments && (
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="h-3 w-3" />
                          <span>{result?.metadata?.comments}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
      </div>

      {/* Load More */}
      {results?.length < totalResults && (
        <div className="text-center">
          <button className="btn-secondary">Load More Results</button>
        </div>
      )}
    </div>
  );
}
