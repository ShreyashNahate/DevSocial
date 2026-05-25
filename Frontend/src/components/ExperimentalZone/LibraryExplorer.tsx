'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Package, Star, Download, ExternalLink, Code, Play, Loader2 } from 'lucide-react'

interface Library {
  id: string
  name: string
  description: string
  version: string
  downloads: string
  stars: number
  category: string
  tags: string[]
  documentation: string
  example: string
  cdnUrl: string
}

const categories = ['all', 'Utilities', 'HTTP', 'Date/Time', 'Visualization', 'UI', 'Animation']

// Predefined examples for popular libraries
const libraryExamples: Record<string, string> = {
  'lodash': `// Import lodash
import _ from 'lodash';

// Example: Deep clone an object
const original = { a: 1, b: { c: 2 } };
const cloned = _.cloneDeep(original);

// Example: Debounce a function
const debouncedFn = _.debounce(() => {
  console.log('Function called!');
}, 300);

// Example: Group array by property
const users = [
  { name: 'John', age: 25 },
  { name: 'Jane', age: 30 },
  { name: 'Bob', age: 25 }
];
const grouped = _.groupBy(users, 'age');
console.log(grouped);`,
  'axios': `// Import axios
import axios from 'axios';

// GET request
const getUsers = async () => {
  try {
    const response = await axios.get('/api/users');
    console.log(response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};

// POST request
const createUser = async (userData) => {
  try {
    const response = await axios.post('/api/users', userData);
    console.log('User created:', response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};

// Request with config
const api = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 1000,
  headers: {'X-Custom-Header': 'foobar'}
});`,
  'react': `// Import React
import React from 'react';
import ReactDOM from 'react-dom/client';

// Simple component
function Greeting({ name }) {
  return <h1>Hello, {name}!</h1>;
}

// Render the component
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Greeting name="World" />);`,
  'moment': `// Import moment
import moment from 'moment';

// Current date and time
const now = moment();
console.log(now.format('YYYY-MM-DD HH:mm:ss'));

// Parse date
const date = moment('2023-12-25', 'YYYY-MM-DD');
console.log(date.format('MMMM Do YYYY'));

// Relative time
console.log(moment().subtract(1, 'days').fromNow()); // "a day ago"`,
  'chart.js': `// Import Chart.js
import Chart from 'chart.js/auto';

// Create a chart
const ctx = document.getElementById('myChart').getContext('2d');
const myChart = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: ['Red', 'Blue', 'Yellow', 'Green', 'Purple', 'Orange'],
    datasets: [{
      label: '# of Votes',
      data: [12, 19, 3, 5, 2, 3],
      backgroundColor: [
        'rgba(255, 99, 132, 0.2)',
        'rgba(54, 162, 235, 0.2)',
        'rgba(255, 205, 86, 0.2)',
        'rgba(75, 192, 192, 0.2)',
        'rgba(153, 102, 255, 0.2)',
        'rgba(255, 159, 64, 0.2)'
      ]
    }]
  }
});`
}

// Default popular libraries to show initially
const defaultLibraries = ['lodash', 'axios', 'react', 'moment', 'chart.js', 'express', 'vue', 'jquery']

export default function LibraryExplorer() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedLibrary, setSelectedLibrary] = useState<Library | null>(null)
  const [libraries, setLibraries] = useState<Library[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchMode, setSearchMode] = useState(false)

  // Fetch initial popular libraries
  useEffect(() => {
    const fetchPopularLibraries = async () => {
      setIsLoading(true)
      try {
        const fetchedLibraries = await Promise.all(
          defaultLibraries.map(async (libName) => {
            return await fetchLibraryData(libName)
          })
        )
        setLibraries(fetchedLibraries.filter(lib => lib !== null) as Library[])
      } catch (error) {
        console.error('Error fetching libraries:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchPopularLibraries()
  }, [])

  // Fetch library data from npm registry
  const fetchLibraryData = async (libraryName: string): Promise<Library | null> => {
    try {
      // Fetch package info
      const packageRes = await fetch(`https://registry.npmjs.org/${libraryName}`)
      const packageData = await packageRes.json()
      
      // Fetch download stats (last week)
      const downloadsRes = await fetch(`https://api.npmjs.org/downloads/point/last-week/${libraryName}`)
      const downloadsData = await downloadsRes.json()
      
      // Fetch GitHub stars (if available)
      let stars = 0
      if (packageData.repository?.url?.includes('github.com')) {
        try {
          const repoUrl = packageData.repository.url
            .replace('git+', '')
            .replace('.git', '')
            .replace('https://github.com/', '')
          const githubRes = await fetch(`https://api.github.com/repos/${repoUrl}`)
          const githubData = await githubRes.json()
          stars = githubData.stargazers_count || 0
        } catch (e) {
          console.warn(`Couldn't fetch GitHub stars for ${libraryName}`)
        }
      }

      // Determine category based on keywords
      let category = 'Utilities'
      const keywords = packageData.keywords || []
      if (keywords.some((k: string) => k.toLowerCase().includes('http'))) {
        category = 'HTTP'
      } else if (keywords.some((k: string) => k.toLowerCase().includes('date') || k.toLowerCase().includes('time'))) {
        category = 'Date/Time'
      } else if (keywords.some((k: string) => k.toLowerCase().includes('chart') || k.toLowerCase().includes('visualization'))) {
        category = 'Visualization'
      } else if (keywords.some((k: string) => k.toLowerCase().includes('ui') || k.toLowerCase().includes('component'))) {
        category = 'UI'
      } else if (keywords.some((k: string) => k.toLowerCase().includes('animate') || k.toLowerCase().includes('animation'))) {
        category = 'Animation'
      }

      return {
        id: packageData._id,
        name: packageData.name,
        description: packageData.description || 'No description available',
        version: packageData['dist-tags']?.latest || 'unknown',
        downloads: downloadsData.downloads ? `${Math.round(downloadsData.downloads / 100000) / 10}M/week` : 'N/A',
        stars: stars,
        category: category,
        tags: keywords.slice(0, 5),
        documentation: packageData.homepage || `https://www.npmjs.com/package/${libraryName}`,
        cdnUrl: `https://cdn.jsdelivr.net/npm/${libraryName}@${packageData['dist-tags']?.latest || 'latest'}`,
        example: libraryExamples[libraryName] || `// Example usage for ${libraryName}\n// Documentation: ${packageData.homepage || `https://www.npmjs.com/package/${libraryName}`}`
      }
    } catch (error) {
      console.error(`Error fetching data for ${libraryName}:`, error)
      return null
    }
  }

  // Search for libraries
  const searchLibraries = async (query: string) => {
    if (!query.trim()) {
      setSearchMode(false)
      return
    }

    setIsLoading(true)
    setSearchMode(true)
    
    try {
      const searchRes = await fetch(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=20`)
      const searchData = await searchRes.json()
      
      const fetchedLibraries = await Promise.all(
        searchData.objects.map(async (result: any) => {
          return await fetchLibraryData(result.package.name)
        })
      )
      
      setLibraries(fetchedLibraries.filter(lib => lib !== null) as Library[])
    } catch (error) {
      console.error('Error searching libraries:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const filteredLibraries = libraries.filter(lib => {
    const matchesSearch = searchMode || 
      lib.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lib.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lib.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCategory = selectedCategory === 'all' || lib.category === selectedCategory
    
    return matchesSearch && matchesCategory
  })

  const runExample = (library: Library) => {
    // In a real implementation, this would execute the code in a sandboxed environment
    console.log(`Running example for ${library.name}:`, library.example)
    alert(`Example code for ${library.name} would run here. Check console for details.`)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Library List */}
      <div className="lg:col-span-2 space-y-6">
        {/* Search and Filters */}
        <div className="card p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  searchLibraries(e.target.value)
                }}
                placeholder="Search libraries..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
              />
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Libraries Grid */}
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          </div>
        ) : filteredLibraries.length === 0 ? (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No libraries found
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              {searchMode 
                ? 'Try a different search term' 
                : 'Popular libraries will appear here'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLibraries.map((library, index) => (
              <motion.div
                key={library.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="card p-6 hover:shadow-lg transition-all cursor-pointer"
                onClick={() => setSelectedLibrary(library)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5 text-primary-500" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {library.name}
                    </h3>
                  </div>
                  <span className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                    v{library.version}
                  </span>
                </div>
                
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                  {library.description}
                </p>

                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1">
                      <Star className="h-3 w-3" />
                      <span>{library.stars.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Download className="h-3 w-3" />
                      <span>{library.downloads}</span>
                    </div>
                  </div>
                  <span className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-400 px-2 py-1 rounded-full">
                    {library.category}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {library.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                  {library.tags.length > 3 && (
                    <span className="text-xs bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full">
                      +{library.tags.length - 3}
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Library Details */}
      <div className="card p-6">
        {selectedLibrary ? (
          <div className="space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Package className="h-6 w-6 text-primary-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedLibrary.name}
                </h2>
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                {selectedLibrary.description}
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gray-50 dark:bg-dark-800 rounded-lg">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedLibrary.stars.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Stars</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-dark-800 rounded-lg">
                <div className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedLibrary.downloads}
                </div>
                <div className="text-sm text-gray-500">Downloads</div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={() => runExample(selectedLibrary)}
                className="w-full btn-primary flex items-center justify-center space-x-2"
              >
                <Play className="h-4 w-4" />
                <span>Try Example</span>
              </button>
              
              <a
                href={selectedLibrary.documentation}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full btn-secondary flex items-center justify-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Documentation</span>
              </a>
            </div>

            {/* CDN Link */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                CDN Link
              </label>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={selectedLibrary.cdnUrl}
                  readOnly
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800 text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(selectedLibrary.cdnUrl)
                    alert('CDN link copied to clipboard!')
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <Code className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Example Code */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Example Usage
              </h3>
              <div className="bg-gray-50 dark:bg-dark-800 rounded-lg p-3 max-h-64 overflow-auto">
                <pre className="text-xs text-gray-900 dark:text-white">
                  {selectedLibrary.example}
                </pre>
              </div>
            </div>

            {/* Tags */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedLibrary.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-primary-100 dark:bg-primary-900/20 text-primary-800 dark:text-primary-400 px-2 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Select a Library
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Choose a library from the list to see details and examples
            </p>
          </div>
        )}
      </div>
    </div>
  )
}