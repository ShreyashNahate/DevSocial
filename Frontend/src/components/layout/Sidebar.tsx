
'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  Zap,
  Play,
  Camera,
  User,
  Code2,
  Settings,
  Moon,
  Sun,
  Search,
  Code,
  Calendar,
  FlaskRound as Flask,
  LogOut,
  MapPin,
  MessageCircle,
  Bookmark,
  TrendingUp,
  Bell,
  Plus,
  Map,
} from 'lucide-react'

import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../providers/AuthProvider'
import GlobalUploadModal from '../Upload/GlobalUploadModal'
import LoginModal from '../Auth/LoginModal'
import NotificationPopup from '../Notifications/NotificationPopup'

interface SidebarProps {
  activeTab: string
  onTabChange: (tab: any) => void
}

const mainNavigation = [
  { id: 'pulse', label: 'Tech Pulse', icon: Zap, color: 'text-primary-500' },
  { id: 'clips', label: 'Code Clips', icon: Play, color: 'text-accent-500' },
  { id: 'feed', label: 'Feed', icon: Code2, color: 'text-green-500' },
  { id: 'snippets', label: 'Code Snippets', icon: Code, color: 'text-indigo-500' },
  { id: 'stories', label: 'Dev Stories', icon: Camera, color: 'text-secondary-500' },
]

const discoverNavigation = [
  { id: 'search', label: 'Search', icon: Search, color: 'text-blue-500' },
  { id: 'meet', label: 'Meet', icon: Calendar, color: 'text-green-500' },
]

const toolsNavigation = [
  { id: 'experimental', label: 'Experimental Zone', icon: Flask, color: 'text-orange-500' },
]

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [avatarSrc, setAvatarSrc] = useState('')
  const pathname = usePathname()

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const localUser = JSON.parse(localStorage.getItem('user') || '{}')
        const username = localUser?.username

        if (!username) return

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/profile/${username}`
        )
        const data = await response.json()

        setAvatarSrc(data.avatar || '/default-avatar.png')
      } catch (error) {
        console.error('Failed to fetch user profile:', error)
      }
    }

    fetchUserProfile()
  }, [])

  const personalNavigation = user
    ? [
        {
          id: `profile/${user.username}`,
          label: 'Profile',
          icon: User,
          color: 'text-indigo-500',
        },
        {
          id: 'bookmarks',
          label: 'Bookmarks',
          icon: Bookmark,
          color: 'text-yellow-500',
        },
      ]
    : [
        {
          id: 'auth',
          label: 'Sign In',
          icon: User,
          color: 'text-green-500',
          onClick: () => setIsLoginModalOpen(true),
        },
      ]

  const renderNavigationSection = (
    title: string,
    items: {
      id: string
      label: string
      icon: React.ElementType
      color: string
      onClick?: () => void
    }[]
  ) => (
    <div className="mb-6">
      <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 px-4">
        {title}
      </h3>
      <div className="space-y-1">
        {items.map(({ id, label, icon: Icon, color, onClick }) => {
          const isActive = pathname === `/${id}` || pathname.includes(id)

          return onClick ? (
            <motion.div
              key={id}
              onClick={onClick}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-700 text-gray-700 dark:text-gray-300"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon className={`h-5 w-5 ${color}`} />
              <span className="font-medium">{label}</span>
            </motion.div>
          ) : (
            <Link key={id} href={`/${id}`} passHref>
              <motion.div
                onClick={() => onTabChange(id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                    : 'hover:bg-gray-50 dark:hover:bg-dark-700 text-gray-700 dark:text-gray-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Icon className={`h-5 w-5 ${isActive ? color : ''}`} />
                <span className="font-medium">{label}</span>
                {isActive && (
                  <motion.div
                    className="ml-auto w-2 h-2 bg-primary-500 rounded-full"
                    layoutId="activeIndicator"
                  />
                )}
              </motion.div>
            </Link>
          )
        })}
      </div>
    </div>
  )

  return (
    <>
      <div className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-dark-700 z-50">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 dark:border-dark-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                <Code2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">DevSocial</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  For Developers
                </p>
              </div>
            </div>
          </div>

          {/* User Info */}
          {user && (
            <div className="p-4 border-b border-gray-200 dark:border-dark-700">
              <div className="flex items-center space-x-3">
                <Link
                  href={`/profile/${user.username || user.email?.split('@')[0]}`}
                  className="flex items-center space-x-3 flex-1 group cursor-pointer"
                >
                  <img
                    src={avatarSrc}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover group-hover:ring-2 group-hover:ring-primary-500 transition"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate group-hover:text-primary-500">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      @{user.username || user.email?.split('@')[0]}
                    </p>
                  </div>
                </Link>
                <NotificationPopup />
              </div>
            </div>
          )}

          {/* Global Upload Button */}
          {user && (
            <div className="p-4 border-b border-gray-200 dark:border-dark-700">
              <motion.button
                onClick={() => setShowUploadModal(true)}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-3 px-4 rounded-xl font-medium hover:from-primary-600 hover:to-secondary-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="h-5 w-5" />
                <span>Create Content</span>
              </motion.button>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-grow px-4 py-4 overflow-y-auto">
            {renderNavigationSection('Main', mainNavigation)}
            {renderNavigationSection('Discover', discoverNavigation)}
            {renderNavigationSection('Tools', toolsNavigation)}
            {renderNavigationSection('Personal', personalNavigation)}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200 dark:border-dark-700">
            <div className="flex items-center justify-between">
              <button onClick={toggleTheme} className="btn-secondary p-2">
                {theme === 'dark' ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </button>
              {user && (
                <button
                  onClick={logout}
                  className="btn-secondary p-2 text-red-500 hover:text-red-600"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Upload Modal */}
      <GlobalUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
      />
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </>
  )
}