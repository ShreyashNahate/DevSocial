'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  Filter,
  Search,
  TrendingUp,
  Code,
  Star,
  Menu,
  X
} from 'lucide-react';
import CodeSnippetCard from './CodeSnippetCard';
import CreateSnippetModal from './CreateSnippetModal';
import { useCodeSnippets } from '../../hooks/useCodeSnippets';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

interface CodeSnippetsPageProps {
  initialSnippetId?: string;
}

export default function CodeSnippetsPage({ initialSnippetId }: CodeSnippetsPageProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'trending'>('popular');
  const [userId, setUserId] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const snippetsPerPage = 8;

  const router = useRouter();
  const {
    snippets = [],
    loading,
    createSnippet,
    likeSnippet,
    bookmarkSnippet,
    forkSnippet,
    trackView,
    hasTrackedView
  } = useCodeSnippets();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUserId(parsedUser?._id || '');
    }
  }, []);

  const handleSnippetView = async (snippetId: string) => {
    if (!hasTrackedView(snippetId)) {
      try {
        await trackView(snippetId);
      } catch (error) {
        console.error("Failed to track snippet view:", error);
      }
    }
  };

  const handleCardClick = (snippet: { id: string; title: string; description: string; language: string; difficulty: string; tags: string[]; stats: { likes: number; views: number; forks: number; }; }) => {
    // Track view first
    handleSnippetView(snippet.id);
    
    // Then navigate to snippet detail page (you might want to implement this)
    // For now, let's just log or you can navigate to a detail page
    console.log("Viewing snippet:", snippet.id);
    // router.push(`/snippets/${snippet.id}`);
  };

  // Auto-track views for featured snippets or when they come into view
  useEffect(() => {
    // Track views for the first few snippets after a delay
    const featuredSnippets = snippets.slice(0, 3); // First 3 snippets
    featuredSnippets.forEach((snippet, index) => {
      if (!hasTrackedView(snippet.id)) {
        setTimeout(() => {
          handleSnippetView(snippet.id);
        }, 1000 + (index * 500)); // Stagger the view tracking
      }
    });
  }, [snippets, trackView, hasTrackedView]);

  const languages = ['all', 'javascript', 'typescript', 'python', 'java', 'cpp', 'rust', 'go', 'html', 'css'];
  const difficulties = ['all', 'beginner', 'intermediate', 'advanced', 'expert'];

  const filteredSnippets = snippets.filter(snippet => {
    const query = searchQuery.toLowerCase();
    return (
      (snippet.title?.toLowerCase().includes(query) ||
        snippet.description?.toLowerCase().includes(query) ||
        snippet.tags?.some(tag => tag.toLowerCase().includes(query))) &&
      (selectedLanguage === 'all' || snippet.language === selectedLanguage) &&
      (selectedDifficulty === 'all' || snippet.difficulty === selectedDifficulty)
    );
  });

  const sortedSnippets = [...filteredSnippets].sort((a, b) => {
    if (sortBy === 'popular') return (b.stats?.likes ?? 0) - (a.stats?.likes ?? 0);
    if (sortBy === 'recent') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    if (sortBy === 'trending') {
      const aScore = (a.stats?.likes ?? 0) + (a.stats?.views ?? 0) + (a.stats?.forks ?? 0);
      const bScore = (b.stats?.likes ?? 0) + (b.stats?.views ?? 0) + (b.stats?.forks ?? 0);
      return bScore - aScore;
    }
    return 0;
  });

  const totalPages = Math.ceil(sortedSnippets.length / snippetsPerPage);
  const currentSnippets = sortedSnippets.slice((currentPage - 1) * snippetsPerPage, currentPage * snippetsPerPage);

  const Pagination = () => (
    <div className="flex justify-center mt-8">
      <nav className="flex items-center gap-1">
        <button
          onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
          disabled={currentPage === 1}
          className="px-3 py-1 text-sm sm:text-base rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-50"
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`px-3 py-1 text-sm sm:text-base rounded-md ${
              page === currentPage
                ? 'bg-primary-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
          disabled={currentPage === totalPages}
          className="px-3 py-1 text-sm sm:text-base rounded-md text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 disabled:opacity-50"
        >
          Next
        </button>
      </nav>
    </div>
  );

  const handleShareSnippet = async (snippetId: string) => {
    const url = `${window.location.origin}/snippets/${snippetId}`;
    
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Snippet URL copied to clipboard!');
    } catch (err) {
      console.error('Failed to share snippet:', err);
    }
  };

  useEffect(() => {
    if (initialSnippetId && snippets.length > 0) {
      const snippet = snippets.find(s => s.id === initialSnippetId);
      if (snippet) {
        console.log('Found initial snippet:', snippet);
      }
    }
  }, [initialSnippetId, snippets]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="pb-3 sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Code className="h-4 w-4 sm:h-6 sm:w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold gradient-text">Code Snippets</h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Discover and share code snippets</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="md:hidden p-2 rounded-lg bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-gray-400"
            >
              {showMobileFilters ? <X className="h-4 w-4" /> : <Filter className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center space-x-1 sm:space-x-2 text-sm sm:text-base px-3 py-2 sm:px-4 sm:py-2"
            >
              <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">Create Snippet</span>
              <span className="sm:hidden">Create</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search snippets, tags, or descriptions..."
              className="w-full pl-10 pr-4 py-2 sm:py-3 text-sm sm:text-base bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Filters - Desktop */}
        <div className="hidden md:flex flex-wrap items-center gap-4 mb-6">
          <select
            value={selectedLanguage}
            onChange={e => setSelectedLanguage(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg"
          >
            {languages.map(lang => (
              <option key={lang} value={lang}>
                {lang === 'all' ? 'All Languages' : lang.charAt(0).toUpperCase() + lang.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={selectedDifficulty}
            onChange={e => setSelectedDifficulty(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-lg"
          >
            {difficulties.map(diff => (
              <option key={diff} value={diff}>
                {diff === 'all' ? 'All Difficulties' : diff.charAt(0).toUpperCase() + diff.slice(1)}
              </option>
            ))}
          </select>
          <div className="flex items-center space-x-2 ml-auto">
            <span className="text-sm text-gray-500">Sort by:</span>
            <div className="flex bg-gray-100 dark:bg-dark-800 rounded-lg p-1">
              {[
                { id: 'popular', label: 'Popular', icon: Star },
                { id: 'recent', label: 'Recent', icon: Filter },
                { id: 'trending', label: 'Trending', icon: TrendingUp }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setSortBy(id as any)}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-md text-sm ${
                    sortBy === id
                      ? 'bg-white dark:bg-dark-700 text-primary-600 dark:text-primary-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Filters Overlay */}
        <AnimatePresence>
          {showMobileFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden mb-6 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl p-4 space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Language
                  </label>
                  <select
                    value={selectedLanguage}
                    onChange={e => setSelectedLanguage(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg"
                  >
                    {languages.map(lang => (
                      <option key={lang} value={lang}>
                        {lang === 'all' ? 'All' : lang.charAt(0).toUpperCase() + lang.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={selectedDifficulty}
                    onChange={e => setSelectedDifficulty(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg"
                  >
                    {difficulties.map(diff => (
                      <option key={diff} value={diff}>
                        {diff === 'all' ? 'All' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort by
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'popular', label: 'Popular', icon: Star },
                    { id: 'recent', label: 'Recent', icon: Filter },
                    { id: 'trending', label: 'Trending', icon: TrendingUp }
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => {
                        setSortBy(id as any);
                        setShowMobileFilters(false);
                      }}
                      className={`flex flex-col items-center justify-center p-2 rounded-lg text-xs ${
                        sortBy === id
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400'
                      }`}
                    >
                      <Icon className="h-3 w-3 mb-1" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Snippets Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card p-4 sm:p-6 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-dark-700 rounded w-1/2 mb-4" />
                <div className="h-24 sm:h-32 bg-gray-200 dark:bg-dark-700 rounded mb-4" />
                <div className="flex space-x-2">
                  <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-16" />
                  <div className="h-6 bg-gray-200 dark:bg-dark-700 rounded w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : sortedSnippets.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {currentSnippets.map(snippet => (
                <motion.div
                  key={snippet.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => handleCardClick(snippet)}
                  className="cursor-pointer" 
                >
                  <CodeSnippetCard
                  snippet={snippet}
                  onLike={likeSnippet}
                  onBookmark={bookmarkSnippet}
                  onFork={forkSnippet}
                  onShare={() => handleShareSnippet(snippet.id)}
                  onComment={() => {
                    // Track view when opening comments
                    handleSnippetView(snippet.id);
                    // Then open comments (you can implement this)
                  }}
                  onClick={() => handleCardClick(snippet)}
                />
              </motion.div>
              ))}
            </div>
            <Pagination />
          </>
        ) : (
          <div className="text-center py-8 sm:py-12">
            <Code className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 dark:text-gray-600 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-white mb-2">No snippets found</h3>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mb-4 sm:mb-6">Try adjusting your search or filters.</p>
            <button 
              onClick={() => setShowCreateModal(true)} 
              className="btn-primary text-sm sm:text-base px-4 py-2 sm:px-6 sm:py-3"
            >
              Create Your First Snippet
            </button>
          </div>
        )}
      </div>

      {/* Create Snippet Modal */}
      {showCreateModal && (
        <CreateSnippetModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={(snippet) => createSnippet({
            ...snippet,
            difficulty: snippet.difficulty as 'beginner' | 'intermediate' | 'advanced' | 'expert'
          })}
        />
      )}

      {/* Mobile Create Button - Fixed at bottom */}
      <div className="md:hidden fixed bottom-6 right-6 z-30">
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-14 h-14 bg-primary-500 rounded-full flex items-center justify-center shadow-lg hover:bg-primary-600 transition-colors"
        >
          <Plus className="h-6 w-6 text-white" />
        </button>
      </div>
    </div>
  );
}