'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, Play, Code, MessageSquare, Award, Calendar, Briefcase } from 'lucide-react'
import VideoUploadModal from './VideoUploadModal'
import AddItemModal from '../Profile/AddItemModal'
import { useProfileAPI } from '../../hooks/useProfileAPI'
import toast from 'react-hot-toast'

interface GlobalUploadModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function GlobalUploadModal({ isOpen, onClose }: GlobalUploadModalProps) {
  const [selectedType, setSelectedType] = useState<string | null>(null)
  const [showVideoUpload, setShowVideoUpload] = useState(false)
  const [showItemModal, setShowItemModal] = useState(false)
  
  const { 
    addProject, 
    addActivity, 
    addAchievement,
    addCodeClip,
    addCodeSnippet,
    addFeedPost 
  } = useProfileAPI()

  const contentTypes = [
    {
      id: 'codeClip',
      title: 'Code Clip',
      description: 'Upload a short video tutorial (< 60 seconds)',
      icon: Play,
      color: 'bg-red-500',
      isVideo: true,
      maxDuration: 60
    },
    {
      id: 'feedVideo',
      title: 'Feed Video',
      description: 'Upload a longer video for your feed (> 60 seconds)',
      icon: MessageSquare,
      color: 'bg-orange-500',
      isVideo: true,
      minDuration: 60
    },
    {
      id: 'codeSnippet',
      title: 'Code Snippet',
      description: 'Share a useful piece of code',
      icon: Code,
      color: 'bg-indigo-500',
      isVideo: false
    },
    {
      id: 'feedPost',
      title: 'Feed Post',
      description: 'Share thoughts, links, or updates',
      icon: MessageSquare,
      color: 'bg-green-500',
      isVideo: false
    },
    {
      id: 'project',
      title: 'Project',
      description: 'Showcase your latest project',
      icon: Briefcase,
      color: 'bg-blue-500',
      isVideo: false
    },
    {
      id: 'activity',
      title: 'Activity',
      description: 'Log your development activities',
      icon: Calendar,
      color: 'bg-purple-500',
      isVideo: false
    },
    {
      id: 'achievement',
      title: 'Achievement',
      description: 'Celebrate your accomplishments',
      icon: Award,
      color: 'bg-yellow-500',
      isVideo: false
    }
  ]

  const handleTypeSelect = (type: any) => {
    setSelectedType(type.id)
    
    if (type.isVideo) {
      setShowVideoUpload(true)
    } else {
      setShowItemModal(true)
    }
    
    // Removed the onClose() call here to prevent modal from closing
  }

  const handleVideoUpload = async (videoData: any) => {
    try {
      if (selectedType === 'codeClip') {
        // await addCodeClip(videoData)
        toast.success('Code clip uploaded successfully!')
      } else if (selectedType === 'feedVideo') {
        // await addFeedPost(videoData);
        toast.success('Feed video uploaded successfully!')
      }
    } catch (error) {
      toast.error('Failed to upload video')
    }
  }

  const handleItemAdd = async (item: any) => {
    try {
      switch (selectedType) {
        case 'project':
          await addProject(item)
          toast.success('Project added successfully!')
          break
        case 'activity':
          await addActivity(item)
          toast.success('Activity added successfully!')
          break
        case 'achievement':
          await addAchievement(item)
          toast.success('Achievement added successfully!')
          break
        case 'codeSnippet':
          await addCodeSnippet(item)
          toast.success('Code snippet added successfully!')
          break
        case 'feedPost':
          await addFeedPost(item)
          toast.success('Feed post created successfully!')
          break
      }
    } catch (error) {
      toast.error(`Failed to add ${selectedType}`)
    }
  }

  const resetState = () => {
    setSelectedType(null)
    setShowVideoUpload(false)
    setShowItemModal(false)
  }

  if (!isOpen) return null

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-r from-primary-500 to-secondary-500 p-6 text-white">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Upload className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Create Content</h2>
                <p className="text-white/80">Choose what you'd like to share with the community</p>
              </div>
            </div>

            {/* Content Types Grid - Made scrollable */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {contentTypes.map((type) => {
                  const Icon = type.icon
                  
                  return (
                    <motion.button
                      key={type.id}
                      onClick={() => handleTypeSelect(type)}
                      className="p-6 bg-gray-50 dark:bg-dark-700 rounded-xl hover:bg-gray-100 dark:hover:bg-dark-600 transition-all duration-200 text-left group"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className={`w-12 h-12 ${type.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                        {type.title}
                      </h3>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {type.description}
                      </p>

                      {type.isVideo && (
                        <div className="mt-3">
                          <span className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 px-2 py-1 rounded-full">
                            {type.maxDuration ? `Max ${type.maxDuration}s` : `Min ${type.minDuration}s`}
                          </span>
                        </div>
                      )}
                    </motion.button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Video Upload Modal */}
      <VideoUploadModal
        isOpen={showVideoUpload}
        onClose={() => {
          setShowVideoUpload(false)
          resetState()
        }}
        type={selectedType as 'codeClip' | 'feedVideo'}
        onUpload={handleVideoUpload}
      />

      {/* Item Add Modal */}
      <AddItemModal
        isOpen={showItemModal}
        onClose={() => {
          setShowItemModal(false)
          resetState()
        }}
        type={selectedType as any}
        onAdd={handleItemAdd}
      />
    </>
  )
}