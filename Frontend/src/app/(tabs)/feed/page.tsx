"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  MessageCircle,
  Heart,
  Share2,
  ChevronUp,
  ChevronDown,
  X,
  FileText,
  Image,
  Code,
  Link,
} from "lucide-react";
import CommentSection from "../../../components/Comments/CommentSection";
import { useFeedPostsData } from "../../../hooks/useFeedPostsData";
import { useAuth } from "../../../components/providers/AuthProvider";
import SearchBar, { SearchFilters } from "../../../components/Search/SearchBar";
import { useFeedVideosData } from "../../../hooks/useFeedVideosData";
import toast from "react-hot-toast";

interface VideoClip {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  author: {
    name: string;
    handle: string;
    avatar: string;
  };
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  views: number;
  createdAt: string;
  isLiked?: boolean;
}

interface FeedPost {
  id: string;
  type: "text" | "image" | "code" | "link";
  title: string;
  content: string;
  code?: { language: string; content: string };
  images?: string[];
  link?: {
    url: string;
    title?: string;
    description?: string;
    thumbnail?: string;
  };
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  user: { name: string; handle: string; avatar: string };
  isLiked?: boolean;
}

interface FeedPageProps {
  searchParams?: {
    videoId?: string;
    postId?: string;
  };
}

export default function Feed({ searchParams }: FeedPageProps) {
  const initialVideoId = searchParams?.videoId;
  const initialPostId = searchParams?.postId;
 
  const [activeTab, setActiveTab] = useState<"videos" | "posts">("videos");
  const [selectedVideo, setSelectedVideo] = useState<VideoClip | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [commentContentId, setCommentContentId] = useState<string | null>(null);
  const [commentContentType, setCommentContentType] = useState<
    "article" | "video" | "code" | "story" | null
  >(null);
  const [initialCommentCount, setInitialCommentCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    type: "all",
    tags: [],
    language: "all",
    sortBy: "relevance",
    dateRange: "all",
  });

  const { posts, loading, error, likePost, fetchPosts } = useFeedPostsData();
   const {
    videos,
    loading: videosLoading,
    error: videosError,
    likeVideo,
    trackView,           // Add this
    hasTrackedView       // Add this
  } = useFeedVideosData();
  const { user } = useAuth();

  const handleVideoPlay = useCallback(async (video: VideoClip) => {
    if (!hasTrackedView(video.id)) {
      try {
        await trackView(video.id);
      } catch (error) {
        console.error("Failed to track video view:", error);
      }
    }
  }, [trackView, hasTrackedView]);

  useEffect(() => {
    // Track views for the first few videos after they load
    const featuredVideos = videos.slice(0, 3); // First 3 videos
    featuredVideos.forEach((video, index) => {
      if (!hasTrackedView(video.id)) {
        setTimeout(() => {
          trackView(video.id).catch(console.error);
        }, 1000 + (index * 500)); // Stagger the view tracking
      }
    });
  }, [videos, trackView, hasTrackedView]);

  const handleVideoSelect = (video: VideoClip) => {
    setSelectedVideo(video);
    
    // Track view immediately when user selects a video
    if (!hasTrackedView(video.id)) {
      setTimeout(() => {
        trackView(video.id).catch(console.error);
      }, 500);
    }
  };

  

  useEffect(() => {
    if (selectedVideo && !hasTrackedView(selectedVideo.id)) {
      // Track view after a short delay when video is selected
      const timer = setTimeout(() => {
        handleVideoPlay(selectedVideo);
      }, 2000); // Track after 2 seconds of viewing
      
      return () => clearTimeout(timer);
    }
  }, [selectedVideo, handleVideoPlay, hasTrackedView]);

  // Mobile detection
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (selectedVideo) {
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.load();
        videoRef.current
          .play()
          .catch((e) => console.error("Error playing video:", e));
      }
    }
  }, [selectedVideo]);

  const togglePlayPause = () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
      
      // Track view when user manually plays the video
      if (selectedVideo && !hasTrackedView(selectedVideo.id)) {
        handleVideoPlay(selectedVideo);
      }
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVideoLike = async () => {
    if (!selectedVideo) return;

    const originalLikes = selectedVideo.likes;
    const originalIsLiked = selectedVideo.isLiked || false;

    setSelectedVideo((prev) =>
      prev
        ? {
            ...prev,
            likes: originalIsLiked ? originalLikes - 1 : originalLikes + 1,
            isLiked: !originalIsLiked,
          }
        : null
    );

    try {
      await likeVideo(selectedVideo.id, originalLikes, originalIsLiked);
    } catch (error) {
      console.error("Failed to like video:", error);
      setSelectedVideo((prev) =>
        prev
          ? {
              ...prev,
              likes: originalLikes,
              isLiked: originalIsLiked,
            }
          : null
      );
    }
  };

  const handleOpenVideoComments = (video: VideoClip) => {
    setCommentContentId(video.id);
    setCommentContentType("video");
    setInitialCommentCount(video.comments);
    setShowCommentsModal(true);
  };

  const handleOpenPostComments = (post: FeedPost) => {
    setCommentContentId(post.id);
    setCommentContentType(mapFeedPostTypeToCommentContentType(post.type));
    setInitialCommentCount(post.comments);
    setShowCommentsModal(true);
  };

  const handleCloseVideoPlayer = () => {
    setSelectedVideo(null);
    setIsPlaying(false);
  };

  const handleCloseCommentsModal = () => {
    setShowCommentsModal(false);
    setCommentContentId(null);
    setCommentContentType(null);
    setInitialCommentCount(0);
  };

  const handleSearch = (query: string, filters: SearchFilters) => {
    setSearchQuery(query);
    setSearchFilters(filters);
    console.log("Search triggered in Feed:", query, filters);
  };

  const getFeedPostTypeIcon = (type: FeedPost["type"]) => {
    switch (type) {
      case "text":
        return FileText;
      case "image":
        return Image;
      case "code":
        return Code;
      case "link":
        return Link;
      default:
        return FileText;
    }
  };

  const getFeedPostTypeColor = (type: FeedPost["type"]) => {
    switch (type) {
      case "text":
        return "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";
      case "code":
        return "bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400";
      case "image":
        return "bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400";
      case "link":
        return "bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400";
    }
  };

  const handleFeedPostLike = async (
    postId: string,
    currentLikes: number,
    isCurrentlyLiked: boolean
  ) => {
    await likePost(postId, currentLikes, isCurrentlyLiked);
  };

  const mapFeedPostTypeToCommentContentType = (
    type: FeedPost["type"]
  ): "article" | "video" | "code" | "story" => {
    switch (type) {
      case "text":
      case "image":
      case "link":
        return "article";
      case "code":
        return "code";
      default:
        return "article";
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views?.toString();
  };

  const handleVideoShare = (video: VideoClip) => {
    const url = `${window.location.origin}/feed/videos/${video.id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        console.log("URL copied to clipboard");
      })
      .catch((err) => {
        console.error("Failed to copy URL:", err);
      });
    toast(`Video URL copied to clipboard: `, { icon: "📋" });
  };

  const handlePostShare = (post: FeedPost) => {
    const url = `${window.location.origin}/feed/posts/${post.id}`;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        console.log("URL copied to clipboard");
      })
      .catch((err) => {
        console.error("Failed to copy URL:", err);
      });
    toast(`Post URL copied to clipboard: `, { icon: "📋" });
  };

  const handleVideoPlayerPlay = () => {
    if (selectedVideo && !hasTrackedView(selectedVideo.id)) {
      handleVideoPlay(selectedVideo);
    }
  };

  useEffect(() => {
    if (initialVideoId) {
      const video = videos.find(v => v.id === initialVideoId);
      if (video) {
        setSelectedVideo(video);
        setActiveTab('videos');
      }
    } else if (initialPostId) {
      setActiveTab('posts');
    }
  }, [initialVideoId, initialPostId, videos]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      <header className="pb-3 sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-2xl font-bold gradient-text">Dev Feed</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {activeTab === "videos"
                    ? "Browse developer videos"
                    : "Explore posts"}
                </p>
              </div>

              <div className="flex items-center space-x-2 md:space-x-4">
                <button
                  onClick={() => setActiveTab("videos")}
                  className={`px-3 py-2 md:px-4 md:py-2 rounded-full font-medium transition-colors text-sm md:text-base ${
                    activeTab === "videos"
                      ? "bg-primary-500 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-dark-700 dark:text-gray-300 dark:hover:bg-dark-600"
                  }`}
                >
                  Videos
                </button>
                <button
                  onClick={() => setActiveTab("posts")}
                  className={`px-3 py-2 md:px-4 md:py-2 rounded-full font-medium transition-colors text-sm md:text-base ${
                    activeTab === "posts"
                      ? "bg-primary-500 text-white"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-dark-700 dark:text-gray-300 dark:hover:bg-dark-600"
                  }`}
                >
                  Posts
                </button>
              </div>
              <div className="w-full md:w-auto">
                <SearchBar onSearch={handleSearch} />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === "videos" && (
          <>
            {videosLoading && (
              <p className="text-center text-gray-500 dark:text-gray-400">
                Loading videos...
              </p>
            )}
            {videosError && (
              <p className="text-center text-red-500">
                Error loading videos: {videosError.message}
              </p>
            )}
            {!videosLoading && !videosError && videos.length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400">
                No videos found.
              </p>
            )}

            {!videosLoading &&
              !videosError &&
              (selectedVideo ? (
                <div className="mb-8">
                  {/* Video Player Container - Mobile Responsive */}
                  <div className={`relative ${
                    isMobile 
                      ? 'w-full h-[60vh] max-h-[60vh]' 
                      : 'w-full md:w-[80vw] lg:w-[60vw] h-[70vh] max-h-[70vh]'
                  } bg-black rounded-xl overflow-hidden aspect-video mb-6 mx-auto`}>
                    <video
                      ref={videoRef}
                      src={selectedVideo.videoUrl}
                      className="w-full h-full object-contain cursor-pointer"
                      loop
                      muted={isMuted}
                      onClick={togglePlayPause}
                      onPlay={handleVideoPlayerPlay} // Add onPlay event
                      autoPlay={isPlaying}
                      playsInline
                      controls={isMobile}
                    />

                    {/* Custom Controls for Desktop */}
                    {!isMobile && (
                      <>
                        <AnimatePresence>
                          {!isPlaying && (
                            <motion.button
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.8 }}
                              onClick={togglePlayPause}
                              className="absolute inset-0 flex items-center justify-center bg-black/30"
                            >
                              <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center">
                                <Play className="h-6 w-6 md:h-8 md:w-8 text-white ml-1" />
                              </div>
                            </motion.button>
                          )}
                        </AnimatePresence>

                        <div className="absolute bottom-4 left-4 flex items-center space-x-3">
                          <button
                            onClick={togglePlayPause}
                            className="w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
                          >
                            {isPlaying ? (
                              <Pause className="h-5 w-5" />
                            ) : (
                              <Play className="h-5 w-5 ml-0.5" />
                            )}
                          </button>

                          <button
                            onClick={toggleMute}
                            className="w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
                          >
                            {isMuted ? (
                              <VolumeX className="h-5 w-5" />
                            ) : (
                              <Volume2 className="h-5 w-5" />
                            )}
                          </button>
                        </div>

                        <button
                          onClick={handleCloseVideoPlayer}
                          className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-all"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Video Info - Mobile Responsive */}
                  <div className="w-full">
                    <div className="card p-4 md:p-6 mb-4">
                      <div className="flex items-center space-x-3 mb-4">
                        <img
                          src={selectedVideo.author.avatar}
                          alt={selectedVideo.author.name}
                          className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-base md:text-lg text-gray-900 dark:text-white">
                            {selectedVideo.author.name}
                          </h3>
                          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                            {selectedVideo.author.handle}
                          </p>
                        </div>
                      </div>

                      <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {selectedVideo.title}
                      </h2>
                      <p className="text-sm md:text-base text-gray-700 dark:text-gray-300 mb-4">
                        {selectedVideo.description}
                      </p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {selectedVideo.tags.length > 0 &&
                          selectedVideo.tags.map((tag) => (
                            <span
                              key={tag}
                              className="text-xs font-medium px-2 py-1 md:px-3 md:py-1 rounded-full bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-400"
                            >
                              #{tag}
                            </span>
                          ))}
                      </div>

                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-center space-x-4 md:space-x-6">
                          <button
                            onClick={handleVideoLike}
                            className={`flex items-center space-x-2 transition-colors ${
                              selectedVideo.isLiked
                                ? "text-red-500"
                                : "text-gray-500 hover:text-red-500"
                            }`}
                          >
                            <Heart
                              className={`h-5 w-5 md:h-6 md:w-6 ${
                                selectedVideo.isLiked ? "fill-current" : ""
                              }`}
                            />
                            <span className="font-medium text-sm md:text-base">
                              {selectedVideo.likes.toLocaleString()}
                            </span>
                          </button>

                          <button
                            onClick={() =>
                              handleOpenVideoComments(selectedVideo)
                            }
                            className={`flex items-center space-x-2 transition-colors ${
                              showCommentsModal &&
                              commentContentId === selectedVideo.id
                                ? "text-primary-500"
                                : "text-gray-500 hover:text-primary-500"
                            }`}
                          >
                            <MessageCircle className="h-5 w-5 md:h-6 md:w-6" />
                            <span className="font-medium text-sm md:text-base">
                              {selectedVideo.comments}
                            </span>
                          </button>

                          <button
                            onClick={() => handleVideoShare(selectedVideo)}
                            className="flex items-center space-x-2 text-gray-500 hover:text-blue-500 transition-colors"
                          >
                            <Share2 className="h-5 w-5 md:h-6 md:w-6" />
                            <span className="font-medium text-sm md:text-base">
                              {selectedVideo.shares}
                            </span>
                          </button>
                        </div>
                        <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                          {new Date(
                            selectedVideo.createdAt
                          ).toLocaleDateString()}{" "}
                          • {formatViews(selectedVideo.views)} views
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                    {videos.map((clip) => (
                      <motion.div
                        key={clip.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: isMobile ? 1 : 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="cursor-pointer"
                        onClick={() => handleVideoSelect(clip)}
                        // onClick={() => setSelectedVideo(clip)}
                      >
                        <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-dark-700 mb-3">
                          <img
                            src={clip.thumbnailUrl}
                            alt={clip.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                            {formatDuration(clip.duration)}
                          </div>
                        </div>
                        <div className="flex space-x-3">
                          <div className="flex-shrink-0">
                            <img
                              src={clip.author.avatar}
                              alt={clip.author.name}
                              className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm md:text-base text-gray-900 dark:text-white line-clamp-2">
                              {clip.title}
                            </h3>
                            <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400">
                              {clip.author.name}
                            </p>
                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 space-x-2">
                              <span>{formatViews(clip.views)} views</span>
                              <span>•</span>
                              <span>
                                {new Date(clip.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </>
              ))}
          </>
        )}

        {activeTab === "posts" && (
          <div className="w-full">
            {loading && (
              <p className="text-center text-gray-500 dark:text-gray-400">
                Loading posts...
              </p>
            )}
            {error && (
              <p className="text-center text-red-500">
                Error loading posts: {error.message}
              </p>
            )}

            {!loading && !error && posts.length === 0 && (
              <p className="text-center text-gray-500 dark:text-gray-400">
                No posts found.
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {posts.map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="card p-4 md:p-6 flex flex-col justify-between group hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-center space-x-3 mb-4">
                    <img
                      src={post.user.avatar}
                      alt={post.user.name}
                      className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-sm md:text-base text-gray-900 dark:text-white truncate">
                        {post.user.name}
                      </h3>
                      <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 truncate">
                        {post.user.handle}
                      </p>
                    </div>
                  </div>

                  <div className="flex-grow mb-4">
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <h3 className="font-bold text-base md:text-lg text-gray-900 dark:text-white line-clamp-2 flex-1">
                        {post.title}
                      </h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full flex-shrink-0 ${getFeedPostTypeColor(
                          post.type
                        )}`}
                      >
                        {post.type}
                      </span>
                    </div>

                    {post.type === "text" && (
                      <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-3">
                        {post.content}
                      </p>
                    )}

                    {post.type === "image" &&
                      post.images &&
                      post.images.length > 0 && (
                        <div className="relative w-full h-32 md:h-48 bg-gray-100 dark:bg-dark-700 rounded-lg overflow-hidden mb-3">
                          <img
                            src={post.images[0]}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                          {post.images.length > 1 && (
                            <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                              +{post.images.length - 1} more
                            </div>
                          )}
                        </div>
                      )}

                    {post.type === "code" && post.code && (
                      <div className="bg-gray-900 rounded-lg p-3 mb-3 overflow-x-auto max-h-32 md:max-h-48">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-gray-400">
                            {post.code.language}
                          </span>
                        </div>
                        <pre className="text-sm text-gray-300 whitespace-pre-wrap break-words">
                          <code>
                            {post.code.content.substring(0, isMobile ? 100 : 200)}
                            {post.code.content.length > (isMobile ? 100 : 200) ? "..." : ""}
                          </code>
                        </pre>
                      </div>
                    )}

                    {post.type === "link" && post.link && (
                      <div className="card p-3 md:p-4 border border-gray-200 dark:border-dark-700 rounded-lg mb-3 flex items-center space-x-3 md:space-x-4">
                        {post.link.thumbnail && (
                          <img
                            src={post.link.thumbnail}
                            alt="Link thumbnail"
                            className="w-12 h-12 md:w-16 md:h-16 object-cover rounded-md flex-shrink-0"
                          />
                        )}
                        <div className="flex-grow min-w-0">
                          <h4 className="font-semibold text-sm md:text-base text-gray-900 dark:text-white line-clamp-1">
                            {post.link.title || post.link.url}
                          </h4>
                          <p className="text-xs md:text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                            {post.link.description}
                          </p>
                          <a
                            href={post.link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-500 text-xs md:text-sm hover:underline line-clamp-1"
                          >
                            {post.link.url}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1 md:gap-2 mb-4">
                    {post.tags.length > 0 &&
                      post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs font-medium px-2 py-1 rounded-full bg-gray-100 text-gray-800 dark:bg-dark-700 dark:text-gray-300"
                        >
                          #{tag}
                        </span>
                      ))}
                  </div>

                  <div className="flex items-center justify-between text-gray-500 dark:text-gray-400 text-xs md:text-sm">
                    <div className="flex items-center space-x-3 md:space-x-4">
                      <button
                        onClick={() =>
                          handleFeedPostLike(
                            post.id,
                            post.likes,
                            post.isLiked || false
                          )
                        }
                        className={`flex items-center space-x-1 transition-colors ${
                          post.isLiked ? "text-red-500" : "hover:text-red-500"
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 md:h-5 md:w-5 ${
                            post.isLiked ? "fill-current" : ""
                          }`}
                        />
                        <span>{post.likes}</span>
                      </button>
                      <button
                        onClick={() => handleOpenPostComments(post)}
                        className={`flex items-center space-x-1 transition-colors ${
                          showCommentsModal && commentContentId === post.id
                            ? "text-primary-500"
                            : "hover:text-primary-500"
                        }`}
                      >
                        <MessageCircle className="h-4 w-4 md:h-5 md:w-5" />
                        <span>{post.comments}</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePostShare(post);
                        }}
                        className="flex items-center space-x-1 hover:text-blue-500 transition-colors"
                      >
                        <Share2 className="h-4 w-4 md:h-5 md:w-5" />
                        <span>{post.shares}</span>
                      </button>
                    </div>
                    <span className="text-xs md:text-sm">{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comments Section Modal - Mobile Responsive */}
      <AnimatePresence>
        {showCommentsModal && commentContentId && commentContentType && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className={`fixed bottom-0 ${
              isMobile 
                ? 'left-0 w-full h-[80vh]' 
                : 'left-[250px] w-[calc(100%-250px)] h-[60vh]'
            } bg-white dark:bg-dark-800 shadow-lg z-50 flex flex-col rounded-t-2xl overflow-hidden`}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Comments
              </h2>
              <button
                onClick={handleCloseCommentsModal}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <CommentSection
                contentType={commentContentType}
                contentId={commentContentId}
                initialCommentCount={initialCommentCount}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}