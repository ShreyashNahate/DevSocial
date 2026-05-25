'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Copy, Download, Maximize2, Terminal, Code } from 'lucide-react'
import Editor from '@monaco-editor/react'
import { useTheme } from '../../hooks/useTheme'

interface CodeEditorProps {
  code: string
  language: string
  output: string
  isRunning: boolean
  onCodeChange: (code: string) => void
  onLanguageChange: (language: string) => void
  onRunCode: () => void
}

const languages = [
  { id: 'javascript', name: 'JavaScript', icon: '🟨' },
]

const codeTemplates = {
  javascript: `// JavaScript Example
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log('Fibonacci sequence:');
for (let i = 0; i < 10; i++) {
  console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`
}


export default function CodeEditor({
  code,
  language,
  output,
  isRunning,
  onCodeChange,
  onLanguageChange,
  onRunCode
}: CodeEditorProps) {
  const { theme } = useTheme()
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleLanguageChange = (newLanguage: string) => {
    onLanguageChange(newLanguage)
    if (codeTemplates[newLanguage as keyof typeof codeTemplates]) {
      onCodeChange(codeTemplates[newLanguage as keyof typeof codeTemplates])
    }
  }

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch (error) {
      console.error('Failed to copy code:', error)
    }
  }

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-white dark:bg-dark-900' : ''}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
        {/* Code Editor Panel */}
        <div className="card p-0 overflow-hidden">
          {/* Editor Header */}
          <div className="bg-gray-50 dark:bg-dark-800 px-4 py-3 border-b border-gray-200 dark:border-dark-700 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Code className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                <span className="font-medium text-gray-900 dark:text-white">Code Editor</span>
              </div>
              
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="px-3 py-1 bg-white dark:bg-dark-700 border border-gray-200 dark:border-dark-600 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
              >
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.icon} {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={copyCode}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title="Copy code"
              >
                <Copy className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title="Toggle fullscreen"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Monaco Editor */}
          <div className="h-96 lg:h-[500px]">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => onCodeChange(value || '')}
              theme={theme === 'dark' ? 'vs-dark' : 'light'}
              options={{
                fontSize: 14,
                lineHeight: 20,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                insertSpaces: true,
                wordWrap: 'on',
                lineNumbers: 'on',
                renderLineHighlight: 'line',
                selectOnLineNumbers: true,
                roundedSelection: false,
                readOnly: false,
                cursorStyle: 'line',
                smoothScrolling: true,
                padding: { top: 16, bottom: 16 },
              }}
            />
          </div>

          {/* Run Button */}
          <div className="p-4 border-t border-gray-200 dark:border-dark-700">
            <motion.button
              onClick={onRunCode}
              disabled={isRunning}
              className="btn-primary flex items-center space-x-2 w-full justify-center"
              whileHover={{ scale: isRunning ? 1 : 1.02 }}
              whileTap={{ scale: isRunning ? 1 : 0.98 }}
            >
              {isRunning ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              <span>{isRunning ? 'Running...' : 'Run Code'}</span>
            </motion.button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="card p-0 overflow-hidden">
          {/* Output Header */}
          <div className="bg-gray-50 dark:bg-dark-800 px-4 py-3 border-b border-gray-200 dark:border-dark-700 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Terminal className="h-4 w-4 text-gray-600 dark:text-gray-400" />
              <span className="font-medium text-gray-900 dark:text-white">Output</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-yellow-500' : output ? 'bg-green-500' : 'bg-gray-400'}`} />
              <span className="text-xs text-gray-500">
                {isRunning ? 'Running' : output ? 'Ready' : 'Idle'}
              </span>
            </div>
          </div>

          {/* Output Content */}
          <div className="h-96 lg:h-[500px] p-4 overflow-auto">
            {isRunning ? (
              <div className="flex items-center justify-center h-full">
                <motion.div
                  className="flex items-center space-x-3 text-gray-500"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                  <span>Executing code...</span>
                </motion.div>
              </div>
            ) : output ? (
              <pre className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap font-mono">
                {output}
              </pre>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-gray-500">
                  <Terminal className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Click "Run Code" to see the output</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Examples */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Examples
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(codeTemplates).map(([lang, template]) => {
            const langInfo = languages.find(l => l.id === lang)
            return (
              <motion.button
                key={lang}
                onClick={() => {
                  onLanguageChange(lang)
                  onCodeChange(template)
                }}
                className="card p-4 text-left hover:shadow-md transition-all"
                whileHover={{ y: -2 }}
              >
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-lg">{langInfo?.icon}</span>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {langInfo?.name} Example
                  </h4>
                </div>
                <pre className="text-xs bg-gray-50 dark:bg-dark-800 p-2 rounded-lg overflow-hidden">
                  <code className="text-gray-700 dark:text-gray-300 line-clamp-3">
                    {template.split('\n').slice(0, 3).join('\n')}...
                  </code>
                </pre>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}