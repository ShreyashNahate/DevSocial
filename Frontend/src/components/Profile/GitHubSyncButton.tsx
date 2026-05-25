'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Github, RefreshCw, CheckCircle, AlertCircle, Download } from 'lucide-react'
import { useProfileAPI } from '../../hooks/useProfileAPI'
import toast from 'react-hot-toast'

interface GitHubSyncButtonProps {
  hasGitHubUsername: boolean
  onSyncComplete: (data: any) => void
}

export default function GitHubSyncButton({ hasGitHubUsername, onSyncComplete }: GitHubSyncButtonProps) {
  const [syncing, setSyncing] = useState(false)
  const [lastSync, setLastSync] = useState<Date | null>(null)
  const { syncGitHub, error } = useProfileAPI()

  const handleSync = async () => {
    if (!hasGitHubUsername) {
      toast.error('Please add your GitHub username first')
      return
    }

    setSyncing(true)
    
    try {
      const result = await syncGitHub()
      if (result) {
        setLastSync(new Date())
        onSyncComplete(result.user)
        toast.success(
          `GitHub data synced! Added ${result.synced.projects} projects, ${result.synced.activities} activities, and ${result.synced.achievements} achievements.`
        )
      }
    } catch (err) {
      toast.error('Failed to sync GitHub data')
    } finally {
      setSyncing(false)
    }
  }

  if (!hasGitHubUsername) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
        <div className="flex items-center space-x-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
          <div>
            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
              GitHub Integration Available
            </p>
            <p className="text-xs text-yellow-600 dark:text-yellow-400">
              Add your GitHub username to automatically sync repositories, activities, and achievements
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Sync Button */}
      <motion.button
        onClick={handleSync}
        disabled={syncing}
        className={`w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-xl font-medium transition-all ${
          syncing
            ? 'bg-gray-100 dark:bg-dark-700 text-gray-500 cursor-not-allowed'
            : 'bg-gray-900 dark:bg-gray-800 hover:bg-gray-800 dark:hover:bg-gray-700 text-white'
        }`}
        whileHover={syncing ? {} : { scale: 1.02 }}
        whileTap={syncing ? {} : { scale: 0.98 }}
      >
        {syncing ? (
          <>
            <RefreshCw className="h-5 w-5 animate-spin" />
            <span>Syncing GitHub Data...</span>
          </>
        ) : (
          <>
            <Github className="h-5 w-5" />
            <span>Sync GitHub Data</span>
            <Download className="h-4 w-4" />
          </>
        )}
      </motion.button>

      {/* Last Sync Info */}
      {lastSync && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            <p className="text-sm text-green-800 dark:text-green-200">
              Last synced: {lastSync.toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        </div>
      )}

      {/* Sync Info */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
        <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
          What gets synced from GitHub:
        </h4>
        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          <li>• Recent repositories → Projects tab</li>
          <li>• Public events → Activities tab</li>
          <li>• Achievements based on stars, repos, followers → Achievements tab</li>
          <li>• Profile stats (followers, repos, etc.)</li>
        </ul>
        <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
          Only public data is accessed. No private information is stored.
        </p>
      </div>
    </div>
  )
}