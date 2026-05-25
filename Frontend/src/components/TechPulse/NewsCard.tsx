"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  ExternalLink,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  TrendingUp,
  Eye,
} from "lucide-react";
import CommentSection from "../Comments/CommentSection";
import { CATEGORIES } from "../../hooks/categories";

interface Article {
  id: string;
  title: string;
  summary: string;
  source: string;
  publishedAt: string;
  readTime: string;
  category: string;
  // tags: string[];
  likes: number;
  comments: number;
  views: string;
  trending?: boolean;
  url: string;
}

interface NewsCardProps {
  article: Article;
}

export default function NewsCard({ article }: NewsCardProps) {
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [currentLikes, setCurrentLikes] = useState(article.likes);
  const [currentCommentCount, setCurrentCommentCount] = useState(article.comments);

  const getCategoryClass = (category: string) => {
    const matched = CATEGORIES.find(
      (c) => c.label.toLowerCase() === category.toLowerCase()
    );
    return matched
      ? `${matched.bg} ${matched.color}`
      : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  };

  return (
    <motion.article
      className="card p-4 sm:p-6 hover:shadow-lg transition-all duration-200"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
        <div className="flex items-center justify-between sm:justify-start sm:space-x-3">
          <div className="flex items-center space-x-2 flex-wrap gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryClass(
                article.category
              )}`}
            >
              {article.category}
            </span>

            {article.trending && (
              <div className="flex items-center space-x-1 text-accent-500">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="text-xs font-medium">Trending</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center justify-between sm:justify-end text-sm text-gray-500">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-xs sm:text-sm">{article.readTime}</span>
          </div>
        </div>
      </div>

      {/* Title */}
      <h2 className="text-lg sm:text-xl font-semibold mb-3 line-clamp-2 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
        {article.title}
      </h2>

      {/* Summary */}
      <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 text-sm sm:text-base">
        {article.summary}
      </p>

      {/* Tags - Uncomment if needed */}
      {/* <div className="flex flex-wrap gap-2 mb-4">
        {article.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-300 rounded-lg text-xs hover:bg-gray-200 dark:hover:bg-dark-600 cursor-pointer transition-colors"
          >
            #{tag}
          </span>
        ))}
      </div> */}

      {/* Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Article Metadata */}
        <div className="flex items-center justify-between sm:justify-start text-xs sm:text-sm text-gray-500">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="flex items-center space-x-1">
              <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
              <span>{article.views}</span>
            </div>
            <span className="hidden xs:inline">{article.source}</span>
            <span className="hidden sm:inline">{article.publishedAt}</span>
          </div>
        </div>

        {/* Mobile source and date */}
        <div className="flex items-center justify-between sm:hidden text-xs text-gray-500">
          <span>{article.source}</span>
          <span>{article.publishedAt}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between sm:justify-end">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <motion.button
              onClick={() => {
                setIsLiked(prev => {
                  const newLikedState = !prev;
                  setCurrentLikes(prevCount => newLikedState ? prevCount + 1 : prevCount - 1);
                  return newLikedState;
                });
              }}
              className={`flex items-center space-x-1 px-2 sm:px-3 py-1.5 rounded-lg transition-all ${
                isLiked
                  ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                  : "hover:bg-gray-100 dark:hover:bg-dark-700"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart className={`h-3 w-3 sm:h-4 sm:w-4 ${isLiked ? "fill-current" : ""}`} />
              <span className="text-xs sm:text-sm">{currentLikes}</span>
            </motion.button>

            <motion.button
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="text-xs sm:text-sm">{currentCommentCount}</span>
            </motion.button>

            <motion.button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-1.5 rounded-lg transition-all ${
                isBookmarked
                  ? "bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400"
                  : "hover:bg-gray-100 dark:hover:bg-dark-700"
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Bookmark
                className={`h-3 w-3 sm:h-4 sm:w-4 ${isBookmarked ? "fill-current" : ""}`}
              />
            </motion.button>

            <motion.button
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Share2 className="h-3 w-3 sm:h-4 sm:w-4" />
            </motion.button>

            <motion.a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4" />
            </motion.a>
          </div>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200 dark:border-dark-700"
        >
          <CommentSection
            contentType="article"
            contentId={article.id}
            initialCommentCount={article.comments}
            onCommentCountChange={setCurrentCommentCount}
          />
        </motion.div>
      )}
    </motion.article>
  );
}