'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Image, Code, MessageSquare, List } from 'lucide-react'
import axios from 'axios'

interface AddStoryModalProps {
  onClose: () => void
  onStoryAdded: (newStory: any) => void // Adjust type as per your Story interface
}

export default function AddStoryModal({ onClose, onStoryAdded }: AddStoryModalProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState<'text' | 'code' | 'poll' | 'image'>('text')
  const [language, setLanguage] = useState('')
  const [codeContent, setCodeContent] = useState('')
  const [pollQuestion, setPollQuestion] = useState('')
  const [pollOptions, setPollOptions] = useState([{ text: '' }, { text: '' }])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      throw new Error("No authentication token found");
    }
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const handlePollOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions]
    newOptions[index].text = value
    setPollOptions(newOptions)
  }

  const addPollOption = () => {
    setPollOptions([...pollOptions, { text: '' }])
  }

  const removePollOption = (index: number) => {
    const newOptions = pollOptions.filter((_, i) => i !== index)
    setPollOptions(newOptions)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0])
      setImageUrl(URL.createObjectURL(e.target.files[0])) // For preview
    }
  }

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setThumbnailFile(e.target.files[0])
      setThumbnailUrl(URL.createObjectURL(e.target.files[0])) // For preview
    }
  }

  const uploadFile = async (file: File, type: 'image' | 'video') => {
    const formData = new FormData();
    formData.append(type, file); // 'image' or 'video' as field name

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token found");
      }
      // For file uploads with FormData, let the browser set the Content-Type header.
      // Only manually set Authorization.
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/upload/${type}`, formData, {
        headers: headers, // Use the modified headers
        withCredentials: true,
      });
      return response.data; // Contains imageUrl or videoUrl
    } catch (uploadError) {
      console.error(`Error uploading ${type}:`, uploadError);
      throw new Error(`Failed to upload ${type}.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log('handleSubmit called!');
    setLoading(true)
    setError(null)

    let finalImageUrl = '';
    let finalThumbnailUrl = '';

    try {
      if (imageFile) {
        const uploadRes = await uploadFile(imageFile, 'image');
        finalImageUrl = uploadRes.imageUrl;
      }

      if (thumbnailFile) {
        const uploadRes = await uploadFile(thumbnailFile, 'image'); // Assuming thumbnail is also an image
        finalThumbnailUrl = uploadRes.imageUrl;
      } else if (type === 'image' && finalImageUrl) {
        // If no specific thumbnail is provided for an image story, use the image itself
        finalThumbnailUrl = finalImageUrl;
      } else {
        // Fallback for other types if no thumbnail is provided
        // You might want a default thumbnail based on type or a generic one
        finalThumbnailUrl = 'https://via.placeholder.com/150?text=Story'; 
      }

      const storyPayload: any = {
        title,
        type,
        thumbnail: finalThumbnailUrl,
      }

      if (type === 'text') {
        storyPayload.content = content
      } else if (type === 'code') {
        storyPayload.content = content // Optional text content
        storyPayload.language = language
        storyPayload.codeContent = codeContent
      } else if (type === 'poll') {
        storyPayload.content = content // Optional text content
        storyPayload.pollQuestion = pollQuestion
        storyPayload.pollOptions = pollOptions.filter(opt => opt.text.trim() !== '')
        if (storyPayload.pollOptions.length < 2) {
          throw new Error('Polls require at least two options.')
        }
      } else if (type === 'image') {
        storyPayload.content = content // Optional text content
        storyPayload.imageUrl = finalImageUrl
        if (!storyPayload.imageUrl) {
          throw new Error('Image story requires an image.')
        }
      }

      const response = await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/stories`, storyPayload, {
        headers : getAuthHeaders(),
        withCredentials: true,
      })

      onStoryAdded(response.data.story)
    } catch (err: any) {
      console.error('Failed to add story:', err)
      setError(err.response?.data?.error || err.message || 'Failed to add story.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
    >


      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 50, opacity: 0 }}
        className="bg-white dark:bg-dark-800 rounded-xl shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-dark-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Create New Story</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <X className="h-6 w-6" />
          </button>
        </div>


        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Story Type <span className="text-red-500">*</span>
            </label>
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setType('text')}
                className={`flex-1 p-2 rounded-md flex items-center justify-center space-x-2 transition-colors ${
                  type === 'text' ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-600'
                }`}
              >
                <MessageSquare className="h-5 w-5" /> <span>Text</span>
              </button>
              <button
                type="button"
                onClick={() => setType('code')}
                className={`flex-1 p-2 rounded-md flex items-center justify-center space-x-2 transition-colors ${
                  type === 'code' ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-600'
                }`}
              >
                <Code className="h-5 w-5" /> <span>Code</span>
              </button>
              <button
                type="button"
                onClick={() => setType('poll')}
                className={`flex-1 p-2 rounded-md flex items-center justify-center space-x-2 transition-colors ${
                  type === 'poll' ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-600'
                }`}
              >
                <List className="h-5 w-5" /> <span>Poll</span>
              </button>
              <button
                type="button"
                onClick={() => setType('image')}
                className={`flex-1 p-2 rounded-md flex items-center justify-center space-x-2 transition-colors ${
                  type === 'image' ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-600'
                }`}
              >
                <Image className="h-5 w-5" /> <span>Image</span>
              </button>
            </div>
          </div>

          {/* Common content field */}
          {type !== 'code' && (
            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Content
              </label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          )}

          {/* Type-specific fields */}
          {type === 'code' && (
            <>
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Language <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., javascript, python, css"
                  required
                />
              </div>
              <div>
                <label htmlFor="codeContent" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Code Content <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="codeContent"
                  value={codeContent}
                  onChange={(e) => setCodeContent(e.target.value)}
                  rows={8}
                  className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white font-mono text-sm focus:ring-primary-500 focus:border-primary-500"
                  required
                />
              </div>
            </>
          )}

          {type === 'poll' && (
            <>
              <div>
                <label htmlFor="pollQuestion" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Poll Question <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="pollQuestion"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Poll Options <span className="text-red-500">*</span>
                </label>
                {pollOptions.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2 mb-2">
                    <input
                      type="text"
                      value={option.text}
                      onChange={(e) => handlePollOptionChange(index, e.target.value)}
                      className="flex-1 p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                      placeholder={`Option ${index + 1}`}
                      required
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removePollOption(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addPollOption}
                  className="mt-2 px-4 py-2 bg-gray-200 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-dark-600 text-sm"
                >
                  Add Option
                </button>
              </div>
            </>
          )}

          {type === 'image' && (
            <div>
              <label htmlFor="imageUpload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Upload Image <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                id="imageUpload"
                accept="image/*"
                onChange={handleImageChange}
                className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500 file:text-white hover:file:bg-primary-600"
                required
              />
              {imageUrl && (
                <div className="mt-4">
                  <img src={imageUrl} alt="Image Preview" className="max-w-full h-32 object-contain rounded-md" />
                </div>
              )}
            </div>
          )}

          {/* Thumbnail upload for all types */}
          <div>
            <label htmlFor="thumbnailUpload" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Thumbnail Image (for grid display)
            </label>
            <input
              type="file"
              id="thumbnailUpload"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="w-full p-2 border border-gray-300 dark:border-dark-600 rounded-md bg-gray-50 dark:bg-dark-700 text-gray-900 dark:text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500 file:text-white hover:file:bg-primary-600"
            />
            {thumbnailUrl && (
              <div className="mt-4">
                <img src={thumbnailUrl} alt="Thumbnail Preview" className="max-w-full h-24 object-contain rounded-md" />
              </div>
            )}
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-dark-700 hover:bg-gray-300 dark:hover:bg-dark-600 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-primary-500 text-white hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? 'Adding Story...' : 'Add Story'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
} 