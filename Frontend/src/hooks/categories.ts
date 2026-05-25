export interface Category{
  id: string;
  label: string;
  color: string;
  bg: string;
}
export const CATEGORIES:Category[] = [
  
    { id: 'all', label: 'All', color: 'text-gray-600', bg: 'bg-gray-100 dark:bg-gray-800' },
    
    // NewsAPI official categories
    { id: 'technology', label: 'Technology', color: 'text-purple-800 dark:text-purple-400', bg: 'bg-purple-100 dark:bg-purple-900/20' },
    { id: 'business', label: 'Business', color: 'text-blue-900 dark:text-blue-300', bg: 'bg-blue-100 dark:bg-blue-900/20' },
    { id: 'entertainment', label: 'Entertainment', color: 'text-pink-800 dark:text-pink-400', bg: 'bg-pink-100 dark:bg-pink-900/20' },
    { id: 'general', label: 'General', color: 'text-gray-800 dark:text-gray-400', bg: 'bg-gray-200 dark:bg-gray-900/20' },
    { id: 'health', label: 'Health', color: 'text-rose-800 dark:text-rose-400', bg: 'bg-rose-100 dark:bg-rose-900/20' },
    { id: 'science', label: 'Science', color: 'text-cyan-800 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-900/20' },
    { id: 'sports', label: 'Sports', color: 'text-indigo-800 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/20' },
    
  ]


  