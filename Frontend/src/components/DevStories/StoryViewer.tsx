"use client";

import { useState, useEffect, ReactNode } from "react";
import { motion } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Users,
} from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import axios from "axios";
import CommentSection from "../Comments/CommentSection";
import { Story } from '../../utils/story';

interface StoryViewerProps {
  stories: Story[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

export default function StoryViewer({
  stories,
  currentIndex,
  onClose,
  onNext,
  onPrevious,
}: StoryViewerProps) {
  const [progress, setProgress] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [showViewers, setShowViewers] = useState(false);
  const [storyData, setStoryData] = useState(stories);
  const [newComment, setNewComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  interface Viewer {
    user: {
      avatar: string;
      name: string;
    };
    viewedAt: string; // Assuming viewedAt is a string, adjust if it's a Date object
  }

  const [viewers, setViewers] = useState<Viewer[]>([]);

  const story = storyData[currentIndex];
  const STORY_DURATION = 5000;

  useEffect(() => {
    setProgress(0);

    // Don't run the timer if comments are open
    if (showComments || showViewers) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          onNext();
          return 0;
        }
        return prev + 100 / (STORY_DURATION / 100);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentIndex, onNext, showComments, showViewers]);

  useEffect(() => {
    if (story && !story.viewed) {
      markStoryAsViewed(story.id);
    }
  }, [story]);

  const markStoryAsViewed = async (storyId: string) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/stories/${storyId}/view`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );
      
      // Update local state
      setStoryData(prev =>
        prev.map(s =>
          s.id === storyId ? { ...s, viewed: true, views: (Number(s.views) || 0) + 1 } : s
        )
      );
    } catch (error) {
      console.error("Error marking story as viewed:", error);
    }
  };

  const handleLike = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/stories/${story.id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      setStoryData(prev =>
        prev.map((s, index) =>
          index === currentIndex
            ? {
                ...s,
                isLiked: response.data.isLiked,
                likes: response.data.likes,
              }
              : s
        )
      );
    } catch (error) {
      console.error("Error liking story:", error);
    }
  };

  const handlePollVote = async (optionIndex) => {
    if (!story.poll || story.poll.hasVoted) return;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/stories/${story.id}/vote`,
        { optionIndex },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      setStoryData(prev =>
        prev.map((s, index) =>
          index === currentIndex && s.poll
            ? {
                ...s,
                poll: response.data.poll,
              }
              : s
          )
        );
      } catch (error) {
        console.error("Error voting on poll:", error);
      }
    };

  const renderStoryContent = () => {
    switch (story?.type) {
      case "code":
        return (
          <div className="flex-1 flex flex-col justify-center p-6 z-10">
            <h3 className="text-lg font-semibold text-white mb-4">
              {story.title}
            </h3>
            <div className="bg-dark-800 rounded-xl overflow-hidden">
              <SyntaxHighlighter
                language={story.code?.language || "javascript"}
                style={vscDarkPlus}
                customStyle={{
                  margin: 0,
                  padding: "1rem",
                  fontSize: "14px",
                  lineHeight: "1.5",
                }}
              >
                {story.code?.content || ""}
              </SyntaxHighlighter>
            </div>
          </div>
        );

      case "poll":
        return (
          <div className="flex-1 flex flex-col justify-center p-6 z-10">
            <h3 className="text-lg font-semibold text-white mb-4">
              {story.poll?.question}
            </h3>
            <div className="space-y-3">
              {story.poll?.options.map((option, index) => {
                const percentage = story.poll?.totalVotes
                  ? (option.votes / story.poll.totalVotes) * 100
                  : 0;
                return (
                  <button
                    key={index}
                    onClick={() => handlePollVote(index)}
                    disabled={story.poll?.hasVoted}
                    className={`w-full bg-white/20 backdrop-blur-md rounded-xl p-4 text-left relative overflow-hidden transition-all ${
                      story.poll?.hasVoted
                        ? "cursor-default"
                        : "hover:bg-white/30 cursor-pointer"
                    }`}
                  >
                    <div
                      className="absolute inset-0 bg-primary-500/30"
                      style={{ width: `${percentage}%` }}
                    />
                    <div className="relative flex justify-between items-center">
                      <span className="text-white font-medium">
                        {option.text}
                      </span>
                      {story.poll?.hasVoted && (
                        <span className="text-white/80 text-sm">
                          {Math.round(percentage)}%
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-white/60 text-sm mt-4 text-center">
              {story.poll?.totalVotes} votes
            </p>
          </div>
        );

      default:
        return (
          <div className="flex-1 flex items-center justify-center p-6 z-10">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-white mb-4">
                {story?.title}
              </h3>
              <p className="text-white/90 text-lg leading-relaxed">
                {story?.content}
              </p>
            </div>
          </div>
        );
    }
  };


  const fetchViewers = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/stories/${story.id}/viewers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );
      setViewers(response.data.viewers);
    } catch (error) {
      console.error("Error fetching viewers:", error);
    }
  };

  const handleShareStory = async () => {
    const url = `${window.location.origin}/stories/${story.id}`;
    try {
      await navigator.clipboard.writeText(url);
      console.log("Story URL copied to clipboard");
      // You can add a toast notification here
    } catch (err) {
      console.error("Failed to share story:", err);
    }
  };

  const handleShowViewers = () => {
    setShowViewers(true);
    fetchViewers();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black z-50 flex items-center justify-center"
    >
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src={story?.thumbnail}
          alt=""
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/60" />
      </div>

      {/* Progress Bars */}
      <div className="absolute top-4 left-4 right-4 flex space-x-1 z-30">
        {stories.map((_, index) => (
          <div
            key={index}
            className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-white transition-all duration-100"
              style={{
                width:
                  index < currentIndex
                    ? "100%"
                    : index === currentIndex
                    ? `${progress}%`
                    : "0%",
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-30">
        <div className="flex items-center space-x-3">
          <img
            src={story?.author?.avatar}
            alt={story?.author?.name}
            className="w-10 h-10 rounded-full border-2 border-white/50"
          />
          <div>
            <h4 className="font-medium text-white">{story?.author?.name}</h4>
            <p className="text-sm text-white/70">{story?.timeAgo}</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-10 h-10 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all z-40"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <div className="absolute inset-0 flex items-center justify-between z-20 pointer-events-none">
        {currentIndex > 0 && (
          <button
            onClick={onPrevious}
            className="w-1/3 h-full flex items-center justify-start pl-4 pointer-events-auto"
          >
            <div className="w-12 h-12 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
              <ChevronLeft className="h-6 w-6" />
            </div>
          </button>
        )}

        <div className="flex-1 h-full" />

        {currentIndex < stories.length - 1 && (
          <button
            onClick={onNext}
            className="w-1/3 h-full flex items-center justify-end pr-4 pointer-events-auto"
          >
            <div className="w-12 h-12 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-all">
              <ChevronRight className="h-6 w-6" />
            </div>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="relative w-full max-w-md mx-4 h-[80vh] flex flex-col z-10">
        {renderStoryContent()}

        {/* Actions */}
        <div className="flex items-center justify-center space-x-6 p-6 z-30">
          <button
            onClick={handleLike}
            className={`flex items-center space-x-2 transition-colors z-40 ${
              story?.isLiked ? "text-red-500" : "text-white/80 hover:text-white"
            }`}
          >
            <Heart
              className={`h-6 w-6 ${story?.isLiked ? "fill-current" : ""}`}
            />
            <span>{story?.likes}</span>
          </button>

          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors z-40"
          >
            <MessageCircle className="h-6 w-6" />
            <span>{story?.comments}</span>
          </button>

          <button
            onClick={handleShareStory}
            className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors z-40"
          >
            <Share2 className="h-6 w-6" />
            <span>Share</span>
          </button>

          <button 
            onClick={handleShowViewers}
            className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors z-40"
          >
            <Eye className="h-6 w-6" />
            <span>{story?.views}</span>
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
  <motion.div
    initial={{ opacity: 0, y: "100%" }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: "100%" }}
    className="absolute bottom-0 left-0 right-0 bg-white dark:bg-dark-800 rounded-t-2xl max-h-[60vh] overflow-hidden z-40 flex flex-col"
  >
    {/* Header remains fixed */}
    <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-dark-700 flex-shrink-0">
      <h3 className="text-lg font-semibold">Comments</h3>
      <button
        onClick={() => setShowComments(false)}
        className="text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white transition"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
    
    {/* Scrollable comment area */}
    <div className="flex-1 overflow-y-auto">
      <div className="p-4">
        <CommentSection
          contentType="story"
          contentId={story.id}
          initialCommentCount={story.comments}
        />
      </div>
    </div>
  </motion.div>
)}

      {/* Viewers Modal */}
      {showViewers && (
        <motion.div
          initial={{ opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "100%" }}
          className="absolute bottom-0 left-0 right-0 bg-white dark:bg-dark-800 rounded-t-2xl max-h-[60vh] overflow-hidden z-40"
        >
          <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-dark-700">
            <h3 className="text-lg font-semibold">Viewers ({story.views})</h3>
            <button
              onClick={() => setShowViewers(false)}
              className="text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 max-h-[50vh] overflow-y-auto">
            <div className="space-y-3">
              {viewers.map((view, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <img
                      src={view.user.avatar}
                      alt={view.user.name}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-medium text-sm">{view.user.name}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(view.viewedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))} {viewers.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No viewers yet
                </p>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
