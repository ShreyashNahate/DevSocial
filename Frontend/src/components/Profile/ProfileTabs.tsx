"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  ExternalLink,
  Github,
  Calendar,
  Award,
  Star,
  GitFork,
  Eye,
  Play,
  Code,
  MessageSquare,
  Heart,
  Share,
  Bookmark,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AddItemModal from "./AddItemModal";
import GitHubSyncButton from "./GitHubSyncButton";
import { useProfileAPI } from "../../hooks/useProfileAPI";
import toast from "react-hot-toast";

interface ProfileTabsProps {
  projects: any[];
  activities: any[];
  achievements: any[];
  codeClips: any[];
  codeSnippets: any[];
  feedPosts: any[];
  hasGitHubUsername: boolean;
  onDataUpdate: (data: any) => void;
}

export default function ProfileTabs({
  projects,
  activities,
  achievements,
  codeClips,
  codeSnippets,
  feedPosts,
  hasGitHubUsername,
  onDataUpdate,
}: ProfileTabsProps) {
  const [activeTab, setActiveTab] = useState<
    | "projects"
    | "activities"
    | "achievements"
    | "codeClips"
    | "codeSnippets"
    | "feed"
  >("projects");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalType, setAddModalType] = useState<
    | "project"
    | "activity"
    | "achievement"
    | "codeClip"
    | "codeSnippet"
    | "feedPost"
  >("project");
  const [tabScrollPosition, setTabScrollPosition] = useState(0);

  const {
    addProject,
    addActivity,
    addAchievement,
    addCodeClip,
    addCodeSnippet,
    addFeedPost,
    deleteProject,
    deleteActivity,
    deleteAchievement,
    deleteCodeClip,
    deleteCodeSnippet,
    deleteFeedPost,
    loading,
  } = useProfileAPI();

  
  const tabs = [
    {
      id: "projects",
      label: "Projects",
      count: projects.length,
      icon: Github,
      color: "text-blue-500",
    },
    {
      id: "activities",
      label: "Activities",
      count: activities.length,
      icon: Calendar,
      color: "text-green-500",
    },
    {
      id: "achievements",
      label: "Achievements",
      count: achievements.length,
      icon: Award,
      color: "text-purple-500",
    },
    {
      id: "codeClips",
      label: "Code Clips",
      count: codeClips.length,
      icon: Play,
      color: "text-red-500",
    },
    {
      id: "codeSnippets",
      label: "Snippets",
      count: codeSnippets.length,
      icon: Code,
      color: "text-indigo-500",
    },
    {
      id: "feed",
      label: "Feed",
      count: feedPosts.length,
      icon: MessageSquare,
      color: "text-orange-500",
    },
  ];

  const handleAddItem = async (item: any) => {
    try {
      let result;
      switch (addModalType) {
        case "project":
          result = await addProject(item);
          break;
        case "activity":
          result = await addActivity(item);
          break;
        case "achievement":
          result = await addAchievement(item);
          break;
        case "codeClip":
          result = await addCodeClip(item);
          break;
        case "codeSnippet":
          result = await addCodeSnippet(item);
          break;
        case "feedPost":
          result = await addFeedPost(item);
          break;
      }

      if (result) {
        onDataUpdate(result.user);
        toast.success(
          `${
            addModalType.charAt(0).toUpperCase() + addModalType.slice(1)
          } added successfully!`
        );
      }
    } catch (error) {
      toast.error(`Failed to add ${addModalType}`);
    }
  };

  const handleDeleteItem = async (
    id: string,
    type:
      | "project"
      | "activity"
      | "achievement"
      | "codeClip"
      | "codeSnippet"
      | "feedPost"
  ) => {
    if (!confirm(`Are you sure you want to delete this ${type}?`)) return;

    try {
      let result;
      switch (type) {
        case "project":
          result = await deleteProject(id);
          break;
        case "activity":
          result = await deleteActivity(id);
          break;
        case "achievement":
          result = await deleteAchievement(id);
          break;
        case "codeClip":
          result = await deleteCodeClip(id);
          break;
        case "codeSnippet":
          result = await deleteCodeSnippet(id);
          break;
        case "feedPost":
          result = await deleteFeedPost(id);
          break;
      }

      if (result) {
        onDataUpdate(result.user);
        toast.success(
          `${
            type.charAt(0).toUpperCase() + type.slice(1)
          } deleted successfully!`
        );
      }
    } catch (error) {
      toast.error(`Failed to delete ${type}`);
    }
  };

  const openAddModal = (
    type:
      | "project"
      | "activity"
      | "achievement"
      | "codeClip"
      | "codeSnippet"
      | "feedPost"
  ) => {
    setAddModalType(type);
    setShowAddModal(true);
  };

  const getLanguageColor = (language: string) => {
    const colors = {
      JavaScript: "bg-yellow-500",
      TypeScript: "bg-blue-500",
      Python: "bg-green-500",
      React: "bg-cyan-500",
      Vue: "bg-green-400",
      Go: "bg-cyan-600",
      Rust: "bg-orange-600",
      Java: "bg-red-500",
    };
    return colors[language as keyof typeof colors] || "bg-gray-500";
  };

  const scrollTabs = (direction: "left" | "right") => {
    const container = document.getElementById("tabs-container");
    if (container) {
      const scrollAmount = 200;
      const newPosition =
        direction === "left"
          ? Math.max(0, tabScrollPosition - scrollAmount)
          : Math.min(
              container.scrollWidth - container.clientWidth,
              tabScrollPosition + scrollAmount
            );

      container.scrollTo({ left: newPosition, behavior: "smooth" });
      setTabScrollPosition(newPosition);
    }
  };

  const renderProjects = () => (
    <div className="space-y-6">
      {/* GitHub Sync */}
      <GitHubSyncButton
        hasGitHubUsername={hasGitHubUsername}
        onSyncComplete={(data) => onDataUpdate(data)}
      />

      {/* Add Button */}
      <button
        onClick={() => openAddModal("project")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Add New Project
        </span>
      </button>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            className="card p-6 group hover:shadow-lg transition-all duration-200"
            whileHover={{ y: -2 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {project.name}
                  </h3>
                  {project.isManual && (
                    <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                      Manual
                    </span>
                  )}
                  {!project.isManual && (
                    <Github className="h-4 w-4 text-gray-500" />
                  )}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-3">
                  {project.description}
                </p>
              </div>

              <div className="flex space-x-2 ml-4">
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {project.isManual && (
                  <button
                    onClick={() => handleDeleteItem(project.id, "project")}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Technologies */}
            {project.technologies && project.technologies.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {project.technologies.map((tech: string) => (
                  <span
                    key={tech}
                    className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-4">
                {project.language && (
                  <div className="flex items-center space-x-1">
                    <div
                      className={`w-3 h-3 rounded-full ${getLanguageColor(
                        project.language
                      )}`}
                    />
                    <span>{project.language}</span>
                  </div>
                )}

                {project.stars !== undefined && (
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4" />
                    <span>{project.stars}</span>
                  </div>
                )}

                {project.forks !== undefined && (
                  <div className="flex items-center space-x-1">
                    <GitFork className="h-4 w-4" />
                    <span>{project.forks}</span>
                  </div>
                )}
              </div>

              <span>{project.lastUpdated}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center py-12">
          <Github className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No projects yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Add your first project or sync from GitHub
          </p>
        </div>
      )}
    </div>
  );

  const renderActivities = () => (
    <div className="space-y-6">
      {/* Add Button */}
      <button
        onClick={() => openAddModal("activity")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Add New Activity
        </span>
      </button>

      {/* Activities List */}
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex space-x-4"
          >
            {/* Timeline Icon */}
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-primary-600 dark:text-primary-400" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="card p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {activity.title}
                      </h4>
                      {activity.isManual && (
                        <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                          Manual
                        </span>
                      )}
                      {!activity.isManual && (
                        <Github className="h-4 w-4 text-gray-500" />
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
                      {activity.description}
                    </p>
                    <span className="text-sm text-gray-500">
                      {activity.timestamp}
                    </span>
                  </div>

                  {activity.isManual && (
                    <button
                      onClick={() => handleDeleteItem(activity.id, "activity")}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {activities.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No activities yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Add your first activity or sync from GitHub
          </p>
        </div>
      )}
    </div>
  );

  const renderAchievements = () => (
    <div className="space-y-6">
      {/* Add Button */}
      <button
        onClick={() => openAddModal("achievement")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Add New Achievement
        </span>
      </button>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((achievement) => (
          <motion.div
            key={achievement.id}
            className="card p-6 text-center relative group"
            whileHover={{ scale: 1.02 }}
          >
            {achievement.isManual && (
              <button
                onClick={() => handleDeleteItem(achievement.id, "achievement")}
                className="absolute top-2 right-2 p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}

            <div
              className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${achievement.color}`}
            >
              <Award className="h-8 w-8 text-white" />
            </div>

            <div className="flex items-center justify-center space-x-2 mb-2">
              <h3 className="font-semibold">{achievement.title}</h3>
              {achievement.isManual && (
                <span className="text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                  Manual
                </span>
              )}
              {!achievement.isManual && (
                <Github className="h-4 w-4 text-gray-500" />
              )}
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              {achievement.description}
            </p>
            <p className="text-xs text-gray-500">
              Earned {achievement.earnedDate}
            </p>
          </motion.div>
        ))}
      </div>

      {achievements.length === 0 && (
        <div className="text-center py-12">
          <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No achievements yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Add your first achievement or sync from GitHub
          </p>
        </div>
      )}
    </div>
  );

  const renderCodeClips = () => (
    <div className="space-y-6">
      {/* Add Button */}
      <button
        onClick={() => openAddModal("codeClip")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Add New Code Clip
        </span>
      </button>

      {/* Code Clips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {codeClips.map((clip) => (
          <motion.div
            key={clip.id}
            className="card overflow-hidden group hover:shadow-lg transition-all duration-200"
            whileHover={{ y: -2 }}
          >
            {/* Video Thumbnail */}
            <div className="relative aspect-video bg-gray-100 dark:bg-dark-700">
              {clip.videoUrl ? (
                <video
                  src={clip.videoUrl}
                  className="w-full h-full object-cover"
                  controls
                  preload="metadata"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play className="h-12 w-12 text-gray-400" />
                </div>
              )}

              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                {Math.floor(clip.duration / 60)}:
                {(clip.duration % 60).toString().padStart(2, "0")}
              </div>

              <button
                onClick={() => handleDeleteItem(clip.id, "codeClip")}
                className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                {clip.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                {clip.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {clip?.tags?.slice(0, 3).map((tag: string) => (
                  <span
                    key={tag}
                    className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-1">
                    <Heart className="h-4 w-4" />
                    <span>{clip.likes}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageSquare className="h-4 w-4" />
                    <span>{clip.comments}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Share className="h-4 w-4" />
                    <span>{clip.shares}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {codeClips.length === 0 && (
        <div className="text-center py-12">
          <Play className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No code clips yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Share your first coding tutorial or demo
          </p>
        </div>
      )}
    </div>
  );

  const renderCodeSnippets = () => (
    <div className="space-y-6">
      {/* Add Button */}
      <button
        onClick={() => openAddModal("codeSnippet")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Add New Code Snippet
        </span>
      </button>

      {/* Code Snippets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {codeSnippets.map((snippet) => (
          <motion.div
            key={snippet.id}
            className="card p-6 group hover:shadow-lg transition-all duration-200"
            whileHover={{ y: -2 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {snippet.title}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      snippet.difficulty === "beginner"
                        ? "bg-green-100 text-green-600"
                        : snippet.difficulty === "intermediate"
                        ? "bg-yellow-100 text-yellow-600"
                        : snippet.difficulty === "advanced"
                        ? "bg-orange-100 text-orange-600"
                        : "bg-red-100 text-red-600"
                    }`}
                  >
                    {snippet.difficulty}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
                  {snippet.description}
                </p>
              </div>

              <button
                onClick={() => handleDeleteItem(snippet.id, "codeSnippet")}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Code Preview */}
            <div className="bg-gray-900 rounded-lg p-4 mb-4 overflow-x-auto">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-400">
                  {snippet.language}
                </span>
                <div
                  className={`w-3 h-3 rounded-full ${getLanguageColor(
                    snippet.language
                  )}`}
                />
              </div>
              <pre className="text-sm text-gray-300 line-clamp-4">
                <code>{snippet.code}</code>
              </pre>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-4">
              {snippet?.tags?.slice(0, 4).map((tag: string) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Heart className="h-4 w-4" />
                  <span>{snippet.likes}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Bookmark className="h-4 w-4" />
                  <span>{snippet.bookmarks}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <GitFork className="h-4 w-4" />
                  <span>{snippet.forks}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Eye className="h-4 w-4" />
                  <span>{snippet.views}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {codeSnippets.length === 0 && (
        <div className="text-center py-12">
          <Code className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No code snippets yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Share your first useful code snippet
          </p>
        </div>
      )}
    </div>
  );

  const renderFeed = () => (
    <div className="space-y-6">
      {/* Add Button */}
      <button
        onClick={() => openAddModal("feedPost")}
        className="w-full flex items-center justify-center space-x-2 p-4 border-2 border-dashed border-gray-300 dark:border-dark-600 rounded-xl hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all"
      >
        <Plus className="h-5 w-5 text-gray-500" />
        <span className="text-gray-600 dark:text-gray-400">
          Create New Post
        </span>
      </button>

      {/* Feed Posts */}
      <div className="space-y-6">
        {feedPosts.map((post) => (
          <motion.div
            key={post.id}
            className="card p-6 group hover:shadow-lg transition-all duration-200"
            whileHover={{ y: -2 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {post.title}
                  </h3>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      post.type === "text"
                        ? "bg-blue-100 text-blue-600"
                        : post.type === "code"
                        ? "bg-purple-100 text-purple-600"
                        : post.type === "image"
                        ? "bg-green-100 text-green-600"
                        : "bg-orange-100 text-orange-600"
                    }`}
                  >
                    {post.type}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
                  {post.content}
                </p>
                <pre className="text-sm text-gray-300">
                  <code>{post?.link?.url}</code>
                </pre>
              </div>

              <button
                onClick={() => handleDeleteItem(post.id, "feedPost")}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Code Content */}
            {post.type === "code" && post.code && (
              <div className="bg-gray-900 rounded-lg p-4 mb-4 overflow-x-auto">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">
                    {post.code.language}
                  </span>
                  <div
                    className={`w-3 h-3 rounded-full ${getLanguageColor(
                      post.code.language
                    )}`}
                  />
                </div>
                <pre className="text-sm text-gray-300">
                  <code>{post.code.content}</code>
                </pre>
              </div>
            )}

            {post.type === "video" && (
              <div className="mb-4">
                <video
                  controls
                  className="w-full rounded-lg"
                  src={post?.video?.url}
                >
                  Your browser does not support the video tag.
                </video>
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-4">
              {post?.tags?.slice(0, 4).map((tag: string) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Heart className="h-4 w-4" />
                  <span>{post.likes}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MessageSquare className="h-4 w-4" />
                  <span>{post.comments}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Share className="h-4 w-4" />
                  <span>{post.shares}</span>
                </div>
              </div>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {feedPosts.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No posts yet
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Share your first post with the community
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Enhanced Tab Navigation with Scroll */}
      <div className="relative">
        {/* Scroll Buttons */}
        {/* <button
          onClick={() => scrollTabs('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white dark:bg-dark-800 shadow-lg rounded-full border border-gray-200 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        
        <button
          onClick={() => scrollTabs('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white dark:bg-dark-800 shadow-lg rounded-full border border-gray-200 dark:border-dark-700 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button> */}

        {/* Tabs Container */}
        <div
          id="tabs-container"
          className="flex space-x-2 bg-gray-100 dark:bg-dark-800 rounded-xl p-2 overflow-x-auto scrollbar-hide mx-8"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all whitespace-nowrap min-w-fit ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-dark-700"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${activeTab === tab.id ? tab.color : ""}`}
                />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="text-xs bg-gray-200 dark:bg-dark-600 px-2 py-1 rounded-full">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === "projects" && renderProjects()}
        {activeTab === "activities" && renderActivities()}
        {activeTab === "achievements" && renderAchievements()}
        {activeTab === "codeClips" && renderCodeClips()}
        {activeTab === "codeSnippets" && renderCodeSnippets()}
        {activeTab === "feed" && renderFeed()}
      </motion.div>

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        type={addModalType}
        onAdd={handleAddItem}
      />
    </div>
  );
}
