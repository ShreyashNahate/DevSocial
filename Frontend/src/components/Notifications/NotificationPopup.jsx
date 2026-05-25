'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Check, User, Code2, MessageCircle, Heart, Zap, Camera, Play, FileText } from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useNotifications } from '../../hooks/useNotifications'
import { useRouter } from 'next/navigation'

const NotificationPopup = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const bellRef = useRef(null)
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications()

  // Detect mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Responsive popup positioning
  const getPopupPosition = () => {
    if (!bellRef.current) {
      return isMobile 
        ? { top: '60px', right: '10px' }
        : { top: '70px', left: '280px' }
    }
    
    const bellRect = bellRef.current.getBoundingClientRect()
    
    if (isMobile) {
      return {
        top: `${bellRect.bottom + window.scrollY + 10}px`,
        right: '10px',
        left: 'auto'
      }
    }
    
    return {
      top: `${bellRect.bottom + window.scrollY + 10}px`,
      left: `${bellRect.left + window.scrollX}px`
    }
  }

  // Mobile-optimized popup styles
  const popupStyles = isMobile 
    ? "fixed w-[calc(100vw-40px)] max-w-80 mx-5 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-dark-700 z-50"
    : "fixed w-80 bg-white dark:bg-dark-800 rounded-xl shadow-xl border border-gray-200 dark:border-dark-700 z-50"

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'follow':
        return <User className="h-4 w-4 text-blue-500" />
      case 'like_clip':
      case 'like_snippet':
      case 'like_post':
      case 'like_story':
        return <Heart className="h-4 w-4 text-red-500" />
      case 'comment_clip':
      case 'comment_snippet':
      case 'comment_post':
      case 'comment_story':
        return <MessageCircle className="h-4 w-4 text-green-500" />
      case 'upload_clip':
        return <Play className="h-4 w-4 text-purple-500" />
      case 'upload_snippet':
        return <Code2 className="h-4 w-4 text-orange-500" />
      case 'upload_post':
        return <FileText className="h-4 w-4 text-indigo-500" />
      case 'upload_story':
        return <Camera className="h-4 w-4 text-pink-500" />
      default:
        return <Zap className="h-4 w-4 text-yellow-500" />
    }
  }
  
  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await markAsRead(notification._id);
    }
    
    switch (notification.type) {
      case 'follow':
        router.push(`/profile/${notification.sender.username}`);
        break;
      case 'like_clip':
      case 'upload_clip':
        router.push(`/clips/${notification.relatedEntity.entityId}`);
        break;
      case 'like_snippet':
      case 'upload_snippet':
        router.push(`/snippets/${notification.relatedEntity.entityId}`);
        break;
      case 'like_post':
      case 'upload_post':
        router.push(`/feed/${notification.relatedEntity.entityId}`);
        break;
      case 'like_story':
      case 'upload_story':
        router.push(`/stories/${notification.relatedEntity.entityId}`);
        break;
      default:
        break;
    }
    
    setIsOpen(false);
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffInHours < 1) {
      return 'Just now'
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`
    } else {
      return `${Math.floor(diffInHours / 24)}d ago`
    }
  }

  const popupPosition = getPopupPosition()

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        ref={bellRef}
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors duration-200"
        aria-label={`Notifications ${unreadCount > 0 ? `(${unreadCount} unread)` : ''}`}
      >
        <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center min-w-[20px]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </button>

      {/* Notification Popup - Responsive Position */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Enhanced Backdrop for Mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-30 z-40"
              onClick={() => setIsOpen(false)}
            />
            
            {/* Responsive Popup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.2 }}
              style={popupPosition}
              className={popupStyles}
            >
              {/* Header with Better Mobile Padding */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-dark-700">
                <h3 className="font-semibold text-gray-900 dark:text-white text-base">Notifications</h3>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="flex items-center space-x-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 p-1"
                    >
                      <Check className="h-3 w-3" />
                      <span className="hidden sm:inline">Mark all read</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg"
                    aria-label="Close notifications"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Notifications List with Mobile Optimized Height */}
              <div className={`overflow-y-auto ${isMobile ? 'max-h-80' : 'max-h-96'}`}>
                {loading ? (
                  <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No notifications yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-dark-700">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className={`p-3 hover:bg-gray-50 dark:hover:bg-dark-700 cursor-pointer transition-colors duration-150 ${
                          !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                        }`}
                        onClick={() => handleNotificationClick(notification)}
                      >
                        <div className="flex items-start space-x-3">
                          {/* Avatar */}
                          <div className="flex-shrink-0">
                            {notification.sender?.avatar ? (
                              <img
                                src={notification.sender.avatar}
                                alt={notification.sender.username}
                                className="h-8 w-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-white" />
                              </div>
                            )}
                          </div>

                          {/* Content with Better Mobile Text Sizing */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              {getNotificationIcon(notification.type)}
                              <p className="text-sm text-gray-900 dark:text-white font-medium truncate">
                                {notification.sender?.username}
                              </p>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              {formatTime(notification.createdAt)}
                            </p>
                          </div>

                          {/* Unread Indicator */}
                          {!notification.isRead && (
                            <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full mt-2" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              {notifications.length > 0 && (
                <div className="p-3 border-t border-gray-200 dark:border-dark-700">
                  <Link 
                    href="/notifications" 
                    className="block text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium py-2"
                    onClick={() => setIsOpen(false)}
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default NotificationPopup