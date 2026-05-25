'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { useLikedByUsersQuery } from '../../hooks/useCodeClipsQuery';

interface LikedByModalProps {
  isOpen: boolean;
  onClose: () => void;
  clipId: string;
  totalLikes: number;
}

export default function LikedByModal({ isOpen, onClose, clipId, totalLikes }: LikedByModalProps) {
  const { data, isLoading, error } = useLikedByUsersQuery(clipId, isOpen);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal - Fixed centering and mobile responsiveness */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-md max-h-[85vh] flex flex-col mx-auto">
              {/* Header with improved mobile touch targets */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200 dark:border-dark-700 flex-shrink-0">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                  Liked by {totalLikes} {totalLikes === 1 ? 'person' : 'people'}
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 sm:p-3 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors touch-manipulation"
                  aria-label="Close"
                >
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </div>

              {/* Content with improved scrolling */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                    <span className="ml-3 text-gray-600 dark:text-gray-400">Loading...</span>
                  </div>
                ) : error ? (
                  <div className="text-center py-8 text-red-500">
                    Failed to load users
                  </div>
                ) : data?.users && data.users.length > 0 ? (
                  <div className="space-y-3 sm:space-y-4">
                    {data.users.map((user) => (
                      <motion.div
                        key={user.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center space-x-3 sm:space-x-4 p-3 sm:p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors cursor-pointer active:bg-gray-100 dark:active:bg-dark-600"
                      >
                        <img
                          src={user.avatar || '/default-avatar.png'}
                          alt={user.name}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 dark:text-white truncate text-base sm:text-lg">
                            {user.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            @{user.username}
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <div className="text-lg mb-2">😔</div>
                    <p>No likes yet</p>
                    <p className="text-sm mt-2">Be the first to like this clip!</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}