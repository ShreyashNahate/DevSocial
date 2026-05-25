'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Code, 
  Play, 
  Save, 
  Share2, 
  Download, 
  Settings, 
  Zap,
  Globe,
  Database,
  Cpu,
  Terminal,
  Layers,
  LucideIcon
} from 'lucide-react'
import CodeEditor from '../../../components/ExperimentalZone/CodeEditor'
import APITester from '../../../components/ExperimentalZone/APITester'
import LibraryExplorer from '../../../components/ExperimentalZone/LibraryExplorer'
import ToolsPanel from '../../../components/ExperimentalZone/ToolsPanel'

type ExperimentalTab = 'code' | 'api' | 'libraries' | 'tools'

export default function ExperimentalZone() {
  const [activeTab, setActiveTab] = useState<ExperimentalTab>('code')
  const [code, setCode] = useState(`// Welcome to the Experimental Zone!
// Test your code, APIs, libraries, and tools here

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

// Generate Fibonacci sequence
const sequence = [];
for (let i = 0; i < 10; i++) {
  sequence.push(fibonacci(i));
}

console.log('Fibonacci sequence:', sequence);`)

  const [language, setLanguage] = useState('javascript')
  const [output, setOutput] = useState('')
  const [isRunning, setIsRunning] = useState(false)


  type TabConfig = {
    id: ExperimentalTab;
    label: string;
    icon: LucideIcon;
    description: string;
  }
  
  const tabs : TabConfig[] = [
    { 
      id: 'code', 
      label: 'Code Editor', 
      icon: Code, 
      description: 'Write and execute code in multiple languages'
    },
    { 
      id: 'api', 
      label: 'API Tester', 
      icon: Globe, 
      description: 'Test REST APIs and GraphQL endpoints'
    },
    { 
      id: 'libraries', 
      label: 'Libraries', 
      icon: Layers, 
      description: 'Explore and test JavaScript libraries'
    },
    { 
      id: 'tools', 
      label: 'Dev Tools', 
      icon: Terminal, 
      description: 'Access various development tools'
    }
  ]

  const handleRunCode = async () => {
    setIsRunning(true)
    try {
      let logs: string[] = []
      const originalLog = console.log
      console.log = (...args) => {
        logs.push(args.join(' '))
      }
  
      eval(code)
      console.log = originalLog
      setOutput(logs.join('\n') || 'No output')
    } catch (error) {
      setOutput(`Error: ${error}`)
    } finally {
      setIsRunning(false)
    }
  }
  
  

  const renderTabContent = () => {
    switch (activeTab) {
      case 'code':
        return (
          <CodeEditor
            code={code}
            language={language}
            output={output}
            isRunning={isRunning}
            onCodeChange={setCode}
            onLanguageChange={setLanguage}
            onRunCode={handleRunCode}
          />
        )
      case 'api':
        return <APITester />
      case 'libraries':
        return <LibraryExplorer />
      case 'tools':
        return <ToolsPanel />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold gradient-text">Experimental Zone</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Test code, APIs, libraries & tools in real-time
                </p>
              </div>
            </div>
            
            {/* <div className="flex items-center space-x-2">
              <button className="btn-secondary flex items-center space-x-2">
                <Save className="h-4 w-4" />
                <span>Save</span>
              </button>
              <button className="btn-secondary flex items-center space-x-2">
                <Share2 className="h-4 w-4" />
                <span>Share</span>
              </button>
              <button className="btn-secondary p-2">
                <Settings className="h-4 w-4" />
              </button>
            </div> */}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tab Navigation */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {tabs.map((tab, index) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`p-6 rounded-2xl border-2 transition-all text-left ${
                  isActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-gray-200 dark:border-dark-700 hover:border-gray-300 dark:hover:border-dark-600 bg-white dark:bg-dark-800'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                  isActive
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400'
                }`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className={`font-semibold mb-2 ${
                  isActive
                    ? 'text-primary-600 dark:text-primary-400'
                    : 'text-gray-900 dark:text-white'
                }`}>
                  {tab.label}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {tab.description}
                </p>
              </motion.button>
            )
          })}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-[600px]"
        >
          {renderTabContent()}
        </motion.div>
      </div>
    </div>
  )
}