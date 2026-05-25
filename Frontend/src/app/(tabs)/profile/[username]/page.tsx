"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  MapPin,
  Link as LinkIcon,
  Calendar,
  Star,
  GitFork,
  Award,
  Briefcase,
  Settings,
  Edit3,
  Github,
  Code,
  Trophy,
  ExternalLink,
  RefreshCw,
  UserPlus,
  UserMinus,
  Loader2,
} from "lucide-react";
import ProfileStats from "../../../../components/Profile/ProfileStats";
import ProfileTabs from "../../../../components/Profile/ProfileTabs";
import SkillBadges from "../../../../components/Profile/SkillBadges";
import EditProfileModal from "../../../../components/Profile/EditProfileModal";
import FollowersModal from "../../../../components/FollowersModal";
import { useProfileAPI } from "../../../../hooks/useProfileAPI";
import { useFollowAPI } from "../../../../hooks/useFollowAPI";
import toast from "react-hot-toast";
import { useParams } from "next/navigation";
import LeetCodeStats from "../../../../components/Profile/LeetCodeStats";

export default function Profile() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  
  const params = useParams();
  const routeUsername = params?.username as string;

  const { fetchProfile, error } = useProfileAPI();
  const { 
    followUser, 
    unfollowUser, 
    checkFollowStatus, 
    loading: followLoading 
  } = useFollowAPI();

  // Get current user info from localStorage or context
  const [currentUserId, setCurrentUserId] = useState(null);

  const getCurrentUserId = async (username) => {
    try {
      const res = await fetch(`http://localhost:5000/api/profile/${username}`);
      if (!res.ok) throw new Error("Failed to fetch user profile");
      const data = await res.json();
      return data?._id || null;
    } catch (error) {
      console.error("Error fetching user:", error);
      return null;
    }
  };
  
  const getCurrentUsername = () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user).username : null;
  };
  
  const currentUsername = getCurrentUsername();
  const isOwnProfile = currentUsername === routeUsername;
  
  // 🔹 Fetch and set current userId
  useEffect(() => {
    if (currentUsername) {
      getCurrentUserId(currentUsername).then((id) => setCurrentUserId(id));
    }
  }, [currentUsername]);
  
  // 🔹 Load profile whenever route changes
  useEffect(() => {
    loadProfile(routeUsername);
  }, [routeUsername]);
  
  // 🔹 Load follow status only when we have profile + userId
  useEffect(() => {
    if (profileData && !isOwnProfile && currentUserId) {
      loadFollowStatus();
    }
  }, [profileData, isOwnProfile, currentUserId]);
  
  // Updated Profile.tsx component section - Replace the relevant parts in your Profile component

// Add this state to track if profile is ready
const [profileReady, setProfileReady] = useState(false);

// Update your loadProfile function
const loadProfile = async (username: string) => {
  setLoading(true);
  setProfileReady(false);
  try {
    const data = await fetchProfile(username);
    if (data) {
      localStorage.setItem("projects", JSON.stringify(data.projects));
      setProfileData(data);
      
      // Use systemFollowers/systemFollowing for accurate counts
      setFollowersCount(data.systemFollowers || data.followers?.length || 0);
      setFollowingCount(data.systemFollowing || data.following?.length || 0);
      
      // Mark profile as ready
      setProfileReady(true);
    } else {
      toast.error("User not found");
    }
  } catch (err) {
    console.error("Failed to load profile:", err);
    toast.error("Failed to load profile data");
  } finally {
    setLoading(false);
  }
};

// Update the useEffect for checking follow status
useEffect(() => {
  // Only check follow status when profile is ready and it's not own profile
  if (profileReady && profileData?._id && !isOwnProfile && currentUserId) {
    loadFollowStatus();
  }
}, [profileReady, profileData?._id, isOwnProfile, currentUserId]);

// Update handleFollowToggle to properly sync counts
const handleFollowToggle = async () => {
  if (!profileData?._id) {
    console.error('No profile data available');
    return;
  }

  console.log('🎯 Follow toggle clicked:', {
    isFollowing: isFollowing,
    targetUserId: profileData._id,
    currentUserId: currentUserId
  });

  try {
    let result;
    if (isFollowing) {
      console.log('📤 Attempting to unfollow...');
      result = await unfollowUser(profileData._id);
      if (result) {
        console.log('✅ Unfollow successful:', result);
        setIsFollowing(false);
        // Update counts from server response
        setFollowersCount(result.targetUser.followers);
        setFollowingCount(result.targetUser.following);
        toast.success('Unfollowed successfully');
      } else {
        console.log('❌ Unfollow failed - no result');
        toast.error('Failed to unfollow');
      }
    } else {
      console.log('📥 Attempting to follow...');
      result = await followUser(profileData._id);
      if (result) {
        console.log('✅ Follow successful:', result);
        setIsFollowing(true);
        // Update counts from server response
        setFollowersCount(result.targetUser.followers);
        setFollowingCount(result.targetUser.following);
        toast.success('Following successfully');
      } else {
        console.log('❌ Follow failed - no result');
        toast.error('Failed to follow');
      }
    }
  } catch (error) {
    console.error('❌ Follow toggle error:', error);
    toast.error('Failed to update follow status');
  }
};

// Update loadFollowStatus to be more robust
const loadFollowStatus = async () => {
  if (!profileData?._id || !currentUserId) {
    console.log('❌ Missing required data for follow status check');
    return;
  }
  
  console.log('🔍 Checking follow status for:', {
    targetUserId: profileData._id,
    currentUserId: currentUserId,
    profileUsername: profileData.username
  });
  
  try {
    const status = await checkFollowStatus(profileData._id);
    console.log('✅ Follow status result:', status);
    setIsFollowing(status);
  } catch (error) {
    console.error('❌ Failed to load follow status:', error);
    // Default to false if there's an error
    setIsFollowing(false);
  }
};

  const handleProfileUpdate = (updatedProfile: any) => {
    setProfileData(updatedProfile);
  };

  const handleDataUpdate = (updatedData: any) => {
    setProfileData(updatedData);
  };

  const getSocialIcon = (platform: string) => {
    switch (platform) {
      case "github":
        return Github;
      case "leetcode":
        return Code;
      case "geeksforgeeks":
        return Trophy;
      default:
        return LinkIcon;
    }
  };

  const getSocialUrl = (platform: string, username: string) => {
    switch (platform) {
      case "github":
        return `https://github.com/${username}`;
      case "leetcode":
        return `https://leetcode.com/${username}`;
      case "geeksforgeeks":
        return `https://auth.geeksforgeeks.org/user/${username}`;
      default:
        return "#";
    }
  };

  const getSocialColor = (platform: string) => {
    switch (platform) {
      case "github":
        return "text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300";
      case "leetcode":
        return "text-orange-500 hover:text-orange-600";
      case "geeksforgeeks":
        return "text-green-600 hover:text-green-700";
      default:
        return "text-gray-500 hover:text-gray-600";
    }
  };

  const renderFollowButton = () => {
    console.log('🎨 Rendering follow button:', {
      isOwnProfile: isOwnProfile,
      isFollowing: isFollowing,
      followLoading: followLoading,
      isHovered: isHovered,
      currentUserId: currentUserId,
      targetUserId: profileData?._id
    });
  
    if (isOwnProfile) {
      console.log('👤 Own profile - showing edit button');
      return (
        <button 
          onClick={() => setShowEditModal(true)}
          className="btn-secondary inline-flex items-center space-x-2"
        >
          <Edit3 className="h-4 w-4" />
          <span>Edit Profile</span>
        </button>
      );
    }
  
    const baseClasses = "inline-flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
    
    const followingClasses = `${baseClasses} bg-gray-100 text-gray-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-red-900/20 dark:hover:text-red-400`;
    
    const notFollowingClasses = `${baseClasses} bg-blue-500 text-white hover:bg-blue-600 border border-blue-500`;
  
    return (
      <button
        onClick={handleFollowToggle}
        disabled={followLoading}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={isFollowing ? followingClasses : notFollowingClasses}
      >
        {followLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            <span>Loading...</span>
          </>
        ) : isFollowing ? (
          <>
            {isHovered ? (
              <>
                <UserMinus className="h-4 w-4 mr-2" />
                <span>Unfollow</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-2" />
                <span>Following</span>
              </>
            )}
          </>
        ) : (
          <>
            <UserPlus className="h-4 w-4 mr-2" />
            <span>Follow</span>
          </>
        )}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400">
            Failed to load profile data
          </p>
          <button
            onClick={() => loadProfile(routeUsername)}
            className="btn-primary mt-4"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Cover & Profile Header */}
      <div className="relative">
        {/* Cover Image */}
        <div className="h-48 lg:h-64 bg-gradient-to-r from-primary-500 via-secondary-500 to-primary-500 relative">
          {profileData.bannerImage && (
            <img
              src={profileData.bannerImage}
              alt="Profile banner"
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black/20" />
        </div>

        {/* Profile Info */}
        <div className="max-w-4xl mx-auto px-4 relative">
          <div className="flex flex-col lg:flex-row lg:items-end lg:space-x-6 -mt-16 lg:-mt-20">
            {/* Avatar */}
            <div className="relative mb-6 lg:mb-5">
              <img
                src={profileData.avatar}
                alt={profileData.name}
                className="w-32 h-32 lg:w-40 lg:h-40 rounded-2xl border-4 border-white dark:border-dark-800 shadow-xl object-cover"
              />
            </div>

            {/* Profile Details */}
            <div className="flex-1 lg:pb-0 mt-3">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white">
                    {profileData.name}
                  </h1>
                  <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">
                    @{profileData.username}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300 mb-4">
                    {profileData.bio}
                  </p>

                  {/* System Followers/Following */}
                  <div className="flex items-center space-x-6 text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                    <div 
                      className="flex items-center space-x-1 cursor-pointer hover:text-primary-500 transition-colors"
                      onClick={() => setShowFollowersModal(true)}
                    >
                      <span className="font-bold text-base text-gray-900 dark:text-white">
                        {followersCount}
                      </span>
                      <span className="opacity-70">Followers</span>
                    </div>
                    <div 
                      className="flex items-center space-x-1 cursor-pointer hover:text-primary-500 transition-colors"
                      onClick={() => setShowFollowingModal(true)}
                    >
                      <span className="font-bold text-base text-gray-900 dark:text-white">
                        {followingCount}
                      </span>
                      <span className="opacity-70">Following</span>
                    </div>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {profileData.location && (
                      <div className="flex items-center space-x-1">
                        <MapPin className="h-4 w-4" />
                        <span>{profileData.location}</span>
                      </div>
                    )}
                    {profileData.website && (
                      <div className="flex items-center space-x-1">
                        <LinkIcon className="h-4 w-4" />
                        <a
                          href={profileData.website}
                          className="text-primary-500 hover:text-primary-600"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {profileData.website.replace(/^https?:\/\//, "")}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>
                        Joined{" "}
                        {new Date(
                          profileData.createdAt || Date.now()
                        ).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Social Handles */}
                  {profileData.socialHandles && (
                    <div className="flex items-center space-x-4 mb-4">
                      {Object.entries(profileData.socialHandles).map(
                        ([platform, username]) => {
                          if (!username) return null;
                          const Icon = getSocialIcon(platform);
                          const url = getSocialUrl(
                            platform,
                            username as string
                          );
                          const colorClass = getSocialColor(platform);

                          return (
                            <motion.a
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center space-x-2 ${colorClass} transition-colors`}
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Icon className="h-5 w-5" />
                              <span className="text-sm font-medium capitalize">
                                {platform === "geeksforgeeks"
                                  ? "GFG"
                                  : platform}
                              </span>
                              <ExternalLink className="h-3 w-3" />
                            </motion.a>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 lg:mt-0">
                  <div className="flex justify-center items-center h-full space-x-3">
                    {!isOwnProfile && (
                      <button className="btn-primary inline-flex items-center space-x-1">
                        <Briefcase className="h-4 w-4 mr-1" />
                        <span>Hire</span>
                      </button>
                    )}

                    {renderFollowButton()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Stats */}
        <h1 className="text-xl lg:text-xl font-bold text-gray-900 dark:text-white">
            Github Stats
        </h1>
        <br></br>
        <ProfileStats stats={profileData.stats} />

        <LeetCodeStats username={profileData.socialHandles?.leetcode} />

        {/* Skills */}
        <SkillBadges skills={profileData.skills} />

        {/* Profile Tabs */}
        <ProfileTabs
          projects={profileData.projects || []}
          activities={profileData.activities || []}
          achievements={profileData.achievements || []}
          codeClips={profileData.codeClips || []}
          codeSnippets={profileData.codeSnippets || []}
          feedPosts={profileData.feedPosts || []}
          hasGitHubUsername={!!profileData.socialHandles?.github}
          onDataUpdate={handleDataUpdate}
        />
      </div>

      {/* Edit Profile Modal */}
      {isOwnProfile && (
        <EditProfileModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          profile={profileData}
          onProfileUpdate={handleProfileUpdate}
        />
      )}

      {/* Followers Modal */}
      <FollowersModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        userId={profileData?._id}
        type="followers"
        title="Followers"
      />

      {/* Following Modal */}
      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        userId={profileData?._id}
        type="following"
        title="Following"
      />
    </div>
  );
}