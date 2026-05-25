"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Plus,
  Menu,
  X,
  Zap,
  Play,
  Camera,
  User,
  Code2,
  Search,
  Code,
  FlaskRound as Flask,
  Bookmark,
  Bell,
  Moon,
  Sun,
  LogOut,
} from "lucide-react";
import { useAuth } from "../providers/AuthProvider";
import { useTheme } from "../../hooks/useTheme";
import GlobalUploadModal from "../Upload/GlobalUploadModal";
import LoginModal from "../Auth/LoginModal";
import NotificationPopup from "../Notifications/NotificationPopup";

interface MobileNavProps {
  className?: string;
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function MobileNav({
  className = "",
  activeTab,
  onTabChange,
}: MobileNavProps) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState("");
  const pathname = usePathname();

  // Navigation items from sidebar
  const mainNavigation = [
    { id: "pulse", label: "Tech Pulse", icon: Zap, color: "text-primary-500" },
    { id: "clips", label: "Code Clips", icon: Play, color: "text-accent-500" },
    { id: "feed", label: "Feed", icon: Code2, color: "text-green-500" },
    {
      id: "snippets",
      label: "Code Snippets",
      icon: Code,
      color: "text-indigo-500",
    },
    {
      id: "stories",
      label: "Dev Stories",
      icon: Camera,
      color: "text-secondary-500",
    },
  ];

  const discoverNavigation = [
    { id: "search", label: "Search", icon: Search, color: "text-blue-500" },
  ];

  const toolsNavigation = [
    {
      id: "experimental",
      label: "Experimental",
      icon: Flask,
      color: "text-orange-500",
    },
  ];

  const personalNavigation = user
    ? [
        {
          id: `profile/${user.username}`,
          label: "Profile",
          icon: User,
          color: "text-indigo-500",
        },
        {
          id: "bookmarks",
          label: "Bookmarks",
          icon: Bookmark,
          color: "text-yellow-500",
        },
      ]
    : [
        {
          id: "auth",
          label: "Sign In",
          icon: User,
          color: "text-green-500",
          onClick: () => setIsLoginModalOpen(true),
        },
      ];

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const localUser = JSON.parse(localStorage.getItem("user") || "{}");
        const username = localUser?.username;

        if (!username) return;

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/profile/${username}`
        );
        const data = await response.json();
        setAvatarSrc(data.avatar || "/default-avatar.png");
      } catch (error) {
        console.error("Failed to fetch user profile:", error);
      }
    };

    fetchUserProfile();
  }, []);

  const handleTabClick = (tabId: string, onClick?: () => void) => {
    if (onClick) {
      onClick();
    } else {
      onTabChange?.(tabId);
    }
    setIsNavOpen(false);
  };

  const renderNavigationSection = (
    items: {
      id: string;
      label: string;
      icon: React.ElementType;
      color: string;
      onClick?: () => void;
    }[]
  ) => (
    <div className="space-y-1">
      {items.map(({ id, label, icon: Icon, color, onClick }) => {
        const isActive = activeTab
          ? activeTab === id
          : pathname === `/${id}` || pathname.includes(id);

        return (
          <Link
            key={id}
            href={`/${id}`}
            onClick={() => handleTabClick(id, onClick)}
          >
            <motion.div
              className={`flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 cursor-pointer ${
                isActive
                  ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                  : "hover:bg-gray-50 dark:hover:bg-dark-700 text-gray-700 dark:text-gray-300"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon
                className={`h-5 w-5 ${isActive ? color : "text-gray-400"}`}
              />
              <span className="font-medium text-sm">{label}</span>
              {isActive && (
                <motion.div
                  className="ml-auto w-2 h-2 bg-primary-500 rounded-full"
                  layoutId="mobileNavIndicator"
                />
              )}
            </motion.div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Top Bar with Menu Toggle */}
      <div
        className={`fixed top-0 left-0 right-0 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700 z-50 ${className}`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          {/* Menu Toggle Button */}
          <button
            onClick={() => setIsNavOpen(!isNavOpen)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-600 transition-colors"
          >
            {isNavOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <Code2 className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg gradient-text">DevSocial</span>
          </Link>

          {/* User Actions */}
          <div className="flex items-center space-x-2">
            {user && <NotificationPopup />}
            {user && (
              <button
                onClick={() => setShowUploadModal(true)}
                className="p-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                <Plus className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      <AnimatePresence>
        {isNavOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNavOpen(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            {/* Navigation Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-80 bg-white dark:bg-dark-800 border-r border-gray-200 dark:border-dark-700 z-50 overflow-y-auto"
            >
              <div className="flex flex-col h-full">
                {/* Header */}
                <div className="p-6 border-b border-gray-200 dark:border-dark-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center">
                        <Code2 className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h1 className="text-xl font-bold gradient-text">
                          DevSocial
                        </h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          For Developers
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Info */}
                {user && (
                  <div className="p-4 border-b border-gray-200 dark:border-dark-700">
                    <Link href={`/profile/${user.username}`} className="block">
                      <div className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg p-2 -m-2 transition-colors duration-200">
                        <img
                          src={avatarSrc}
                          alt={user.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            @{user.username || user.email?.split("@")[0]}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </div>
                )}

                {/* Navigation Content */}
                <div className="flex-1 px-4 py-6 space-y-6">
                  {/* Main Navigation */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Main
                    </h3>
                    {renderNavigationSection(mainNavigation)}
                  </div>

                  {/* Discover Navigation */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Discover
                    </h3>
                    {renderNavigationSection(discoverNavigation)}
                  </div>

                  {/* Tools Navigation */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Tools
                    </h3>
                    {renderNavigationSection(toolsNavigation)}
                  </div>

                  {/* Personal Navigation */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                      Personal
                    </h3>
                    {renderNavigationSection(personalNavigation)}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-200 dark:border-dark-700">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={toggleTheme}
                      className="flex items-center space-x-2 p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                      {theme === "dark" ? (
                        <Sun className="h-5 w-5" />
                      ) : (
                        <Moon className="h-5 w-5" />
                      )}
                      <span className="text-sm">Theme</span>
                    </button>

                    {user && (
                      <button
                        onClick={() => {
                          logout();
                          setIsNavOpen(false);
                        }}
                        className="flex items-center space-x-2 p-2 text-red-500 hover:text-red-600 transition-colors"
                      >
                        <LogOut className="h-5 w-5" />
                        <span className="text-sm">Logout</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Spacing for Content */}
      {/* <div className="h-16" /> */}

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
  );
}
