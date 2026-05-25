"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, ChevronLeft, ChevronRight } from "lucide-react";
import StoryViewer from "./StoryViewer";
import { useStoriesData } from "../../hooks/useStoriesData";
import AddStoryModal from "./AddStoryModal";


interface DevStoriesProps {
  initialSnippetId?: string;
}
export default function DevStories({ initialSnippetId }: DevStoriesProps) {
  // State to track which user's stories are being viewed and which story within that user's set
  const [selectedStoryGroup, setSelectedStoryGroup] = useState<{ userIndex: number; storyIndex: number } | null>(null);
  const { groupedStories, refetch } = useStoriesData(); // Use groupedStories

  const [showAddStoryModal, setShowAddStoryModal] = useState(false);

  // Function to handle opening the StoryViewer for a specific user
  const handleOpenStoryViewer = (userIndex: number) => {
    setSelectedStoryGroup({ userIndex, storyIndex: 0 });
  };

  // Functions to navigate between stories/users in the viewer
  const handleNextStory = () => {
    if (selectedStoryGroup === null) return;

    const currentUserStories = groupedStories[selectedStoryGroup.userIndex]?.stories;
    if (!currentUserStories) return;

    if (selectedStoryGroup.storyIndex < currentUserStories.length - 1) {
      // Next story in current user's group
      setSelectedStoryGroup(prev => prev ? { ...prev, storyIndex: prev.storyIndex + 1 } : null);
    } else if (selectedStoryGroup.userIndex < groupedStories.length - 1) {
      // Last story of current user, move to next user's first story
      setSelectedStoryGroup(prev => prev ? { userIndex: prev.userIndex + 1, storyIndex: 0 } : null);
    } else {
      // Last story of last user, close viewer
      setSelectedStoryGroup(null);
    }
  };

  const handlePreviousStory = () => {
    if (selectedStoryGroup === null) return;

    if (selectedStoryGroup.storyIndex > 0) {
      // Previous story in current user's group
      setSelectedStoryGroup(prev => prev ? { ...prev, storyIndex: prev.storyIndex - 1 } : null);
    } else if (selectedStoryGroup.userIndex > 0) {
      // First story of current user, move to previous user's last story
      const prevUserIndex = selectedStoryGroup.userIndex - 1;
      const prevUserLastStoryIndex = groupedStories[prevUserIndex].stories.length - 1;
      setSelectedStoryGroup({ userIndex: prevUserIndex, storyIndex: prevUserLastStoryIndex });
    } else {
      // First story of first user, close viewer
      setSelectedStoryGroup(null);
    }
  };


  useEffect(() => {
    if (initialSnippetId && groupedStories.length > 0) {
      // Find the snippet with matching ID
      const story = groupedStories.flatMap(userGroup => userGroup.stories)
    }
  }, [initialSnippetId, groupedStories]);



  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="pb-3 sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-6xl mx-auto px-3 md:px-4 py-3 md:py-4">
          <h1 className="text-xl md:text-2xl font-bold gradient-text">Dev Stories</h1>
          <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
            24-hour developer updates & code snippets
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-3 md:px-4 py-4 md:py-6">
        {/* Stories Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-4">
          {/* Add Story */}
          <motion.button
            onClick={() => setShowAddStoryModal(true)}
            className="aspect-[9/16] bg-gradient-to-br from-primary-500 to-secondary-500 rounded-xl md:rounded-2xl flex flex-col items-center justify-center text-white relative overflow-hidden group shadow-lg"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 group-active:bg-black/30 transition-all" />
            <Plus className="h-6 w-6 md:h-8 md:w-8 mb-1 md:mb-2 relative z-10" />
            <span className="text-xs md:text-sm font-medium relative z-10 px-2 text-center">
              Add Story
            </span>
          </motion.button>

          {/* Story User Circles */}
          {groupedStories.map((userGroup, userIndex) => {
            const firstStory = userGroup.stories[0]; // Use the first story for thumbnail/author info
            const hasViewedAll = userGroup.stories.every(story => story.viewed); // Check if all stories in group are viewed

            return (
              <motion.button
                key={userGroup.author.id}
                onClick={() => handleOpenStoryViewer(userIndex)}
                className="aspect-[9/16] relative rounded-xl md:rounded-2xl overflow-hidden group shadow-md hover:shadow-lg transition-shadow"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <img
                  src={firstStory.thumbnail}
                  alt={firstStory.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                {/* Author Avatar */}
                <div className="absolute top-2 md:top-3 left-2 md:left-3">
                  <div
                    className={`w-8 h-8 rounded-full border-2 ${
                      hasViewedAll ? "border-gray-400" : "border-primary-400"
                    } p-0.5`}
                  >
                    <img
                      src={userGroup.author.avatar}
                      alt={userGroup.author.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                </div>

                {/* Story Info (displaying author name for the group) */}
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-white text-sm font-medium line-clamp-2">
                    {userGroup.author.name}
                  </p>
                  <p className="text-white/80 text-xs">{firstStory.timeAgo} Ago</p>
                </div>

                {/* No type indicator needed here, as it's a user group */}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Story Viewer Modal */}
      <AnimatePresence>
        {selectedStoryGroup !== null && groupedStories[selectedStoryGroup.userIndex] && (
          <StoryViewer
            stories={groupedStories[selectedStoryGroup.userIndex].stories} // Pass only the selected user's stories
            currentIndex={selectedStoryGroup.storyIndex}
            onClose={() => setSelectedStoryGroup(null)}
            onNext={handleNextStory}
            onPrevious={handlePreviousStory}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showAddStoryModal && (
          <AddStoryModal
            onClose={() => setShowAddStoryModal(false)}
            onStoryAdded={(newStory) => {
              setShowAddStoryModal(false);
              refetch(); // Refetch stories to update the grouped display
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
