"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, PanInfo } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  MessageCircle,
  Share2,
  MoreVertical,
  X,
  ArrowUp,
  ArrowDown,
  Eye,
  SkipBack,
  SkipForward,
  Maximize2,
  Minimize2,
  Loader2,
} from "lucide-react";
import { useCodeClipsData } from "../../../hooks/useCodeClipsData";
import CommentSection from "../../../components/Comments/CommentSection";
import { useAuth } from "../../../components/providers/AuthProvider";
import toast from "react-hot-toast";
import LikedByModal from "../../../components/CodeClips/LikedByModel";

export default function CodeClips() {
  const [currentClipIndex, setCurrentClipIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { clips, likeClip, trackView, hasTrackedView } = useCodeClipsData();
  
  const [showLikedBy, setShowLikedBy] = useState(false);
  const { user } = useAuth();

  const clip = clips[currentClipIndex];

  const [isClipLiked, setIsClipLiked] = useState(clip?.isLiked || false);
  const [likesCount, setLikesCount] = useState(clip?.likes || 0);
  const [commentsCount, setCommentsCount] = useState(clip?.comments || 0);
  const [pressTimer, setPressTimer] = useState<NodeJS.Timeout | null>(null);
  

  const handleLikePressStart = () => {
    const timer = setTimeout(() => {
      if (likesCount > 0) {
        handleOpenLikedBy();
      }
    }, 500); // 500ms long press
    setPressTimer(timer);
  };

  useEffect(() => {
    const trackClipView = async () => {
      if (!clip?.id || hasTrackedView(clip.id)) return;

      // Wait a bit to ensure user is actually viewing
      const timer = setTimeout(async () => {
        try {
          await trackView(clip.id);
        } catch (error) {
          console.error("Failed to track view:", error);
        }
      }, 1500); // Track after 1.5 seconds of viewing

      return () => clearTimeout(timer);
    };

    trackClipView();
  }, [clip?.id, trackView, hasTrackedView]);
  

  const handleLikePressEnd = () => {
    if (pressTimer) {
      clearTimeout(pressTimer);
      setPressTimer(null);
    }
  };

  // Mobile detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const handleOpenLikedBy = () => {
    setShowLikedBy(true);
  };

  // Auto-hide controls on mobile
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isMobile && isPlaying) {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
  
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
  
      return () => {
        if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
      };
    }
  }, [isMobile, isPlaying]);

  // Show controls when user interacts
  const handleShowControls = useCallback(() => {
    setShowControls(true);
    if (controlsTimeout) clearTimeout(controlsTimeout);

    if (isMobile && isPlaying) {
      const timeout = setTimeout(() => {
        setShowControls(false);
      }, 3000);
      setControlsTimeout(timeout);
    }
  }, [isMobile, isPlaying, controlsTimeout]);

  // Enhanced pan gesture handler for smoother swiping
  const handlePanEnd = (_: any, info: PanInfo) => {
    const { offset, velocity } = info;

    if (Math.abs(offset.y) > Math.abs(offset.x)) {
      if (offset.y < -50 || velocity.y < -500) {
        if (currentClipIndex < clips.length - 1) {
          handleNext();
        }
      } else if (offset.y > 50 || velocity.y > 500) {
        if (currentClipIndex > 0) {
          handlePrevious();
        }
      }
    }
  };

  // Handle clip change (no auto-play)
  useEffect(() => {
    const video = videoRef.current;
    if (!clip || !video) {
      setError("No clip or video element available");
      setIsLoading(false);
      setIsPlaying(false);
      return;
    }

    // Reset states
    setIsClipLiked(clip.isLiked || false);
    setLikesCount(clip.likes || 0);
    setCommentsCount(clip.comments || 0);
    setIsPlaying(false);
    setIsLoading(true);
    setError(null);

    // Reset video element
    video.pause();
    video.removeAttribute("src");
    video.load();

    // Set new video source
    video.src = clip.videoUrl;
    video.muted = isMuted;
    video.preload = "auto";

    const handleLoadedMetadata = () => {
      console.log(
        "Metadata loaded for clip:",
        clip.id,
        "Duration:",
        video.duration
      );
      video.currentTime = 0;
      setIsLoading(false);
    };

    const handleError = () => {
      const errorMessage = video.error
        ? `Video error: ${video.error.message} (Code: ${video.error.code})`
        : "Unknown video error";
      console.error(errorMessage);
      setError(errorMessage);
      setIsLoading(false);
      setIsPlaying(false);
    };

    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("error", handleError);

    return () => {
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("error", handleError);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [clip?.id, isMuted]);

  // Keep video element's muted property in sync with isMuted state
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = isMuted;
    }
  }, [isMuted]);

  // Sync isPlaying state with video's actual state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => {
      console.log("Video playing");
      setIsPlaying(true);
    };
    const handlePause = () => {
      console.log("Video paused");
      setIsPlaying(false);
    };

    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    return () => {
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
    };
  }, []);

  // Play/pause handler (controls both video and audio via muted state)
  const handlePlayPause = async () => {
    const video = videoRef.current;
    if (!video) {
      console.error("No video element available");
      return;
    }

    try {
      if (!video.paused) {
        video.pause();
        setIsPlaying(false);
        console.log("Paused video and audio");
      } else {
        if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
          console.log("Waiting for video to be ready");
          await new Promise((resolve) => {
            video.addEventListener("canplay", resolve, { once: true });
          });
        }
        await video.play();
        setIsPlaying(true);
        console.log("Playing video and audio");
      }
    } catch (error) {
      console.error("Play/pause error:", error);
      setIsPlaying(false);
      setError("Failed to play video. Please try again.");
    }
  };

  const handleNext = () => {
    console.log("Navigating to next clip");
    setCurrentClipIndex((prev) => (prev + 1) % clips.length);
    setShowComments(false);
  };

  const handlePrevious = () => {
    console.log("Navigating to previous clip");
    setCurrentClipIndex((prev) => (prev - 1 + clips.length) % clips.length);
    setShowComments(false);
  };

  const handleLike = async () => {
    if (!clip) return;
    console.log("Liking clip:", clip.id);
    await likeClip(clip.id);
    setIsClipLiked(true);
    setLikesCount((prev) => prev + 1);
  };

  const handleCommentCountChange = (newCount: number) => {
    setCommentsCount(newCount);
  };

  const toggleComments = () => {
    console.log("Toggling comments:", !showComments);
    setShowComments((prev) => !prev);
  };

  // Keyboard navigation for desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showComments) {
        if (e.key === "ArrowDown") handleNext();
        else if (e.key === "ArrowUp") handlePrevious();
        else if (e.key === " ") {
          e.preventDefault();
          handlePlayPause();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [clips.length, showComments]);

  const handleShare = () => {
    if (!clip) return;
    const url = `${window.location.origin}/clips/${clip.id}`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        console.log("URL copied to clipboard");
        toast("Clip URL copied to clipboard!", { icon: "📋" });
      })
      .catch((err) => console.error("Failed to copy URL:", err));
  };

  // Fullscreen functionality
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    try {
      if (!isFullscreen) {
        if (containerRef.current.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        }
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Single tap to play/pause, double tap to like
  let lastTap = 0;
  let tapTimeout: NodeJS.Timeout | null = null;

  const handleTouchEnd = (e: React.TouchEvent) => {
    const currentTime = new Date().getTime();
    const tapLength = currentTime - lastTap;

    if (tapTimeout) {
      clearTimeout(tapTimeout);
    }

    if (tapLength < 500 && tapLength > 0) {
      // Double tap
      e.preventDefault();
      handleLike();
      const heartElement = document.createElement("div");
      heartElement.innerHTML = "❤️";
      heartElement.style.cssText = `
        position: absolute;
        left: ${e.changedTouches[0].clientX}px;
        top: ${e.changedTouches[0].clientY}px;
        transform: translate(-50%, -50%);
        font-size: 2rem;
        z-index: 1000;
        pointer-events: none;
        animation: heartFloat 1s ease-out forwards;
      `;
      document.body.appendChild(heartElement);
      setTimeout(() => heartElement.remove(), 1000);
    } else {
      // Single tap
      tapTimeout = setTimeout(() => {
        handlePlayPause();
        handleShowControls();
      }, 200);
    }
    lastTap = currentTime;
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[calc(100vh-4rem)] bg-black overflow-hidden lg:h-screen"
    >
      {/* CSS for heart animation */}
      <style jsx>{`
        @keyframes heartFloat {
          0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -150%) scale(1.5);
          }
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* Mobile Swipe Indicators */}
      {isMobile && showControls && (
        <div className="absolute inset-y-0 left-0 right-0 pointer-events-none">
          {currentClipIndex > 0 && (
            <motion.div
              initial={{ opacity: 0.3 }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white/60 text-center"
            >
              <ArrowDown className="h-6 w-6 mx-auto mb-1" />
              <div className="text-xs">Swipe down for previous</div>
            </motion.div>
          )}
          {currentClipIndex < clips.length - 1 && (
            <motion.div
              initial={{ opacity: 0.3 }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 translate-y-1/2 text-white/60 text-center"
            >
              <ArrowUp className="h-6 w-6 mx-auto mb-1" />
              <div className="text-xs">Swipe up for next</div>
            </motion.div>
          )}
        </div>
      )}

      {/* Video Container with Pan Gesture */}
      <motion.div
        className="relative h-full flex items-center justify-center"
        onPanEnd={handlePanEnd}
        onDragStart={handleShowControls}
        drag={isMobile ? "y" : false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.1}
      >
        {!clip ? (
           <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
           <div className="text-center">
             <Loader2 className="w-8 h-8 animate-spin text-white mx-auto mb-2" />
             <div className="text-white text-sm">No clips Available</div>
           </div>
         </div>
        ) : (
          <motion.div
            key={currentClipIndex}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            className="relative w-full h-full max-h-full"
          >
            <video
              ref={videoRef}
              className={`w-full h-full object-contain max-h-full ${
                isMobile ? "cursor-none" : "cursor-pointer"
              }`}
              loop
              muted={isMuted}
              preload="auto"
              playsInline
              onClick={isMobile ? undefined : handlePlayPause}
              onTouchEnd={isMobile ? handleTouchEnd : undefined}
            />

{isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-white mx-auto mb-2" />
              <div className="text-white text-sm">Loading video...</div>
            </div>
          </div>
        )}

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm"
              >
                <div className="text-center p-4">
                  <div className="text-red-500 text-lg mb-2">⚠️</div>
                  <div className="text-red-400 text-sm">{error}</div>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Navigation Controls - Responsive */}
      <AnimatePresence>
        {(!isMobile || showControls) && (
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 flex flex-col space-y-4 md:space-y-6"
          >
            <motion.button
              onClick={handlePrevious}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`w-10 h-10 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-all ${
                currentClipIndex === 0 ? "opacity-30 cursor-not-allowed" : ""
              }`}
              disabled={currentClipIndex === 0}
            >
              <SkipBack className="h-4 w-4 md:h-5 md:w-5" />
            </motion.button>

            <motion.button
              onClick={handleNext}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`w-10 h-10 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/60 transition-all ${
                currentClipIndex === clips.length - 1
                  ? "opacity-30 cursor-not-allowed"
                  : ""
              }`}
              disabled={currentClipIndex === clips.length - 1}
            >
              <SkipForward className="h-4 w-4 md:h-5 md:w-5" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Controls - Responsive */}
      <AnimatePresence>
        {(!isMobile || showControls) && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="absolute right-2 md:right-4 bottom-24 lg:bottom-1/2 lg:transform lg:translate-y-1/2 flex flex-col space-y-3 md:space-y-4"
          >
            <motion.button
              onClick={handlePlayPause}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <AnimatePresence mode="wait">
                {isPlaying ? (
                  <motion.div
                    key="pause"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Pause className="h-4 w-4 md:h-5 md:w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="play"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Play className="h-4 w-4 md:h-5 md:w-5 ml-0.5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              onClick={() => setIsMuted(!isMuted)}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <AnimatePresence mode="wait">
                {isMuted ? (
                  <motion.div
                    key="muted"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <VolumeX className="h-4 w-4 md:h-5 md:w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="volume"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <Volume2 className="h-4 w-4 md:h-5 md:w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              onClick={handleLike}
              onMouseDown={handleLikePressStart}
              onMouseUp={handleLikePressEnd}
              onMouseLeave={handleLikePressEnd}
              onTouchStart={handleLikePressStart}
              onTouchEnd={handleLikePressEnd}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white relative"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Heart
                className={`h-4 w-4 md:h-5 md:w-5 transition-colors ${
                  isClipLiked ? "fill-red-500 text-red-500" : ""
                }`}
              />
              {likesCount > 0 && (
                <span className="absolute -bottom-1 -right-1 text-xs bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                  {likesCount > 99 ? "99+" : likesCount}
                </span>
              )}
            </motion.button>
            <motion.button
              onClick={toggleComments}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white relative"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <MessageCircle className="h-4 w-4 md:h-5 md:w-5" />
              {commentsCount > 0 && (
                <span className="absolute -bottom-1 -right-1 text-xs bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                  {commentsCount > 99 ? "99+" : commentsCount}
                </span>
              )}
            </motion.button>

            <motion.button
              onClick={handleShare}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Share2 className="h-4 w-4 md:h-5 md:w-5" />
            </motion.button>

            <motion.button
              onClick={isMobile ? toggleFullscreen : undefined}
              className="w-11 h-11 md:w-12 md:h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {isMobile ? (
                isFullscreen ? (
                  <Minimize2 className="h-4 w-4 md:h-5 md:w-5" />
                ) : (
                  <Maximize2 className="h-4 w-4 md:h-5 md:w-5" />
                )
              ) : (
                <MoreVertical className="h-4 w-4 md:h-5 md:w-5" />
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clip Info - Mobile Responsive */}
      <AnimatePresence>
        {clip && (!isMobile || showControls) && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="absolute bottom-2 md:bottom-4 left-2 md:left-4 right-16 md:right-20 text-white"
          >
            <div className="bg-gradient-to-t from-black/60 to-transparent p-3 md:p-4 rounded-lg backdrop-blur-sm">
              <div className="space-y-2 md:space-y-3">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <img
                    src={clip.author?.avatar}
                    alt={clip.author?.name}
                    className="w-7 h-7 md:w-8 md:h-8 rounded-full border-2 border-white/20"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm md:text-base truncate">
                        {clip.author?.name}
                      </span>
                      <span className="text-xs md:text-sm opacity-75 flex-shrink-0">
                        @{clip.author?.handle}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-sm md:text-base line-clamp-1 md:line-clamp-none">
                    {clip.title}
                  </h3>
                  <p className="text-xs md:text-sm opacity-90 line-clamp-2 mt-1">
                    {clip.description}
                  </p>
                </div>

                <div className="flex space-x-1 md:space-x-2 overflow-x-auto scrollbar-hide">
                  {clip.tags?.slice(0, isMobile ? 2 : 4).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-white/20 px-2 py-1 rounded-full whitespace-nowrap"
                    >
                      #{tag}
                    </span>
                  ))}
                  {clip.tags && clip.tags.length > (isMobile ? 2 : 4) && (
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full whitespace-nowrap">
                      +{clip.tags.length - (isMobile ? 2 : 4)}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-3 md:space-x-4 text-xs md:text-sm">
                  <div className="flex items-center space-x-1">
                    <Heart className="h-3 w-3 md:h-4 md:w-4" />
                    <span>
                      {likesCount > 999
                        ? `${(likesCount / 1000).toFixed(1)}k`
                        : likesCount}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageCircle className="h-3 w-3 md:h-4 md:w-4" />
                    <span>
                      {commentsCount > 999
                        ? `${(commentsCount / 1000).toFixed(1)}k`
                        : commentsCount}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Eye className="h-3 w-3 md:h-4 md:w-4" />
                    <span>
                      {clip.views > 999
                        ? `${(clip.views / 1000).toFixed(1)}k`
                        : clip.views || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Comments Section Overlay - Mobile Responsive */}
      <AnimatePresence>
        {showComments && clip && (
          <motion.div
            initial={isMobile ? { y: "100%" } : { x: "100%" }}
            animate={isMobile ? { y: 0 } : { x: 0 }}
            exit={isMobile ? { y: "100%" } : { x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
            className={`absolute z-30 bg-white dark:bg-dark-800 shadow-xl flex flex-col ${
              isMobile
                ? "inset-x-0 bottom-0 h-[calc(85vh-4rem)] rounded-t-3xl"
                : "inset-y-0 right-0 w-full md:w-1/2 lg:w-1/3"
            }`}
          >
            <div
              className={`flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-700 ${
                isMobile ? "relative" : ""
              }`}
            >
              {isMobile && (
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
              )}
              <div className="flex items-center space-x-3">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Comments
                </h2>
                <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-dark-700 px-2 py-1 rounded-full">
                  {commentsCount}
                </span>
              </div>
              <button
                onClick={toggleComments}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <CommentSection
                contentType="code"
                contentId={clip.id}
                initialCommentCount={commentsCount}
                onCommentCountChange={handleCommentCountChange}
              />
            </div>
          </motion.div>
        )}
        <LikedByModal
                isOpen={showLikedBy}
                onClose={() => setShowLikedBy(false)}
                clipId={clip?.id}
                totalLikes={likesCount}
              />
      </AnimatePresence>
    </div>
  );
}
