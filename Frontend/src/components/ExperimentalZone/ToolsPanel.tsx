'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Hash, 
  Palette, 
  Type, 
  Image, 
  Code, 
  Zap,
  Copy,
  Download,
  RefreshCw,
  Settings,
  ImagePlus,
  Code2,
  Cpu,
  Binary,
  FileText,
  Link2
} from 'lucide-react'
import CryptoJS from 'crypto-js'
import tinycolor from 'tinycolor2'

interface Tool {
  id: string
  name: string
  description: string
  icon: any
  category: string
  component: React.ComponentType<any>
}

// Hash Generator Tool
function HashGenerator() {
  const [input, setInput] = useState('')
  const [hashType, setHashType] = useState('md5')
  const [output, setOutput] = useState('')

  const generateHash = () => {
    if (!input.trim()) {
      setOutput('')
      return
    }

    let hash
    switch (hashType) {
      case 'md5':
        hash = CryptoJS.MD5(input).toString()
        break
      case 'sha1':
        hash = CryptoJS.SHA1(input).toString()
        break
      case 'sha256':
        hash = CryptoJS.SHA256(input).toString()
        break
      case 'sha512':
        hash = CryptoJS.SHA512(input).toString()
        break
      default:
        hash = ''
    }
    setOutput(hash)
  }

  useEffect(() => {
    if (input) {
      generateHash()
    }
  }, [input, hashType])

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Input Text
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter text to hash..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        />
      </div>

      <div className="flex space-x-3">
        <select
          value={hashType}
          onChange={(e) => setHashType(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        >
          <option value="md5">MD5</option>
          <option value="sha1">SHA1</option>
          <option value="sha256">SHA256</option>
          <option value="sha512">SHA512</option>
        </select>
        
        <button
          onClick={generateHash}
          disabled={!input.trim()}
          className="btn-primary flex items-center space-x-2 disabled:opacity-50"
        >
          <Hash className="h-4 w-4" />
          <span>Generate</span>
        </button>
      </div>

      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Hash Output
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={output}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800 font-mono text-sm"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(output)
                alert('Hash copied to clipboard!')
              }}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// Color Palette Generator
function ColorPalette() {
  const [baseColor, setBaseColor] = useState('#3b82f6')
  const [palette, setPalette] = useState<string[]>([])
  const [paletteType, setPaletteType] = useState('analogous')

  const generatePalette = () => {
    const color = tinycolor(baseColor)
    let colors: string[] = []

    switch (paletteType) {
      case 'monochromatic':
        colors = tinycolor(baseColor).monochromatic(5).map(c => c.toHexString())
        break
      case 'analogous':
        colors = tinycolor(baseColor).analogous(5).map(c => c.toHexString())
        break
      case 'complementary':
        colors = [
          baseColor,
          tinycolor(baseColor).complement().toHexString()
        ]
        break
      case 'triadic':
        colors = tinycolor(baseColor).triad().map(c => c.toHexString())
        break
      case 'tetradic':
        colors = tinycolor(baseColor).tetrad().map(c => c.toHexString())
        break
      default:
        colors = [baseColor]
    }

    // Add shades and tints
    if (paletteType === 'monochromatic') {
      colors = [
        color.clone().lighten(30).toHexString(),
        color.clone().lighten(15).toHexString(),
        color.toHexString(),
        color.clone().darken(15).toHexString(),
        color.clone().darken(30).toHexString()
      ]
    }

    setPalette(colors)
  }

  useEffect(() => {
    generatePalette()
  }, [baseColor, paletteType])

  return (
    <div className="space-y-4">
      <div className="flex space-x-3">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Base Color
          </label>
          <div className="flex space-x-3">
            <input
              type="color"
              value={baseColor}
              onChange={(e) => setBaseColor(e.target.value)}
              className="w-16 h-10 border border-gray-300 dark:border-dark-600 rounded-lg"
            />
            <input
              type="text"
              value={baseColor}
              onChange={(e) => setBaseColor(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 font-mono"
            />
          </div>
        </div>
      </div>

      <div className="flex space-x-3">
        <select
          value={paletteType}
          onChange={(e) => setPaletteType(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        >
          <option value="monochromatic">Monochromatic</option>
          <option value="analogous">Analogous</option>
          <option value="complementary">Complementary</option>
          <option value="triadic">Triadic</option>
          <option value="tetradic">Tetradic</option>
        </select>
        
        <button
          onClick={generatePalette}
          className="btn-primary flex items-center space-x-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Regenerate</span>
        </button>
      </div>

      {palette.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Color Palette
          </label>
          <div className="grid grid-cols-5 gap-2">
            {palette.map((color, index) => (
              <div
                key={index}
                className="aspect-square rounded-lg border border-gray-300 dark:border-dark-600 cursor-pointer hover:scale-105 transition-transform relative group"
                style={{ backgroundColor: color }}
                onClick={() => {
                  navigator.clipboard.writeText(color)
                  alert(`Copied: ${color}`)
                }}
                title={`Click to copy: ${color}`}
              >
                <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                  {color}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Lorem Ipsum Generator
function LoremGenerator() {
  const [wordCount, setWordCount] = useState(50)
  const [paragraphCount, setParagraphCount] = useState(1)
  const [output, setOutput] = useState('')
  const [copied, setCopied] = useState(false)

  const generateLorem = () => {
    const loremWords = [
      'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
      'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
      'magna', 'aliqua', 'ut', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
      'exercitation', 'ullamco', 'laboris', 'nisi', 'ut', 'aliquip', 'ex', 'ea',
      'commodo', 'consequat', 'duis', 'aute', 'irure', 'dolor', 'in', 'reprehenderit',
      'in', 'voluptate', 'velit', 'esse', 'cillum', 'dolore', 'eu', 'fugiat', 'nulla',
      'pariatur', 'excepteur', 'sint', 'occaecat', 'cupidatat', 'non', 'proident',
      'sunt', 'in', 'culpa', 'qui', 'officia', 'deserunt', 'mollit', 'anim', 'id',
      'est', 'laborum'
    ]

    let result = ''
    for (let p = 0; p < paragraphCount; p++) {
      let paragraph = ''
      for (let i = 0; i < wordCount; i++) {
        const randomIndex = Math.floor(Math.random() * loremWords.length)
        paragraph += loremWords[randomIndex] + ' '
      }
      // Capitalize first letter and add period
      paragraph = paragraph.charAt(0).toUpperCase() + paragraph.slice(1).trim() + '. '
      result += paragraph + '\n\n'
    }

    setOutput(result.trim())
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    generateLorem()
  }, [wordCount, paragraphCount])

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Word Count
          </label>
          <input
            type="number"
            value={wordCount}
            onChange={(e) => setWordCount(Math.min(500, Math.max(1, parseInt(e.target.value) || 50)))}
            min="1"
            max="500"
            className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Paragraph Count
          </label>
          <input
            type="number"
            value={paragraphCount}
            onChange={(e) => setParagraphCount(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
            min="1"
            max="10"
            className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Generated Text
          </label>
          <button
            onClick={copyToClipboard}
            className="text-sm text-primary-500 hover:text-primary-600 flex items-center space-x-1"
          >
            <Copy className="h-3 w-3" />
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>
        <textarea
          value={output}
          readOnly
          rows={8}
          className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800"
        />
      </div>
    </div>
  )
}

// Base64 Encoder/Decoder
function Base64Tool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState('encode')

  const transform = () => {
    if (!input.trim()) {
      setOutput('')
      return
    }

    try {
      if (mode === 'encode') {
        setOutput(btoa(input))
      } else {
        setOutput(atob(input))
      }
    } catch (error) {
      setOutput('Error: Invalid input for selected mode')
    }
  }

  useEffect(() => {
    transform()
  }, [input, mode])

  return (
    <div className="space-y-4">
      <div className="flex space-x-3">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        >
          <option value="encode">Encode</option>
          <option value="decode">Decode</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {mode === 'encode' ? 'Text to Encode' : 'Base64 to Decode'}
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === 'encode' ? 'Enter text to encode to Base64...' : 'Enter Base64 to decode...'}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        />
      </div>

      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {mode === 'encode' ? 'Base64 Output' : 'Decoded Text'}
          </label>
          <div className="flex space-x-2">
            <textarea
              value={output}
              readOnly
              rows={4}
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800 font-mono text-sm"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(output)
                alert('Copied to clipboard!')
              }}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors self-start"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// URL Encoder/Decoder
function URLTool() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState('encode')

  const transform = () => {
    if (!input.trim()) {
      setOutput('')
      return
    }

    try {
      if (mode === 'encode') {
        setOutput(encodeURIComponent(input))
      } else {
        setOutput(decodeURIComponent(input))
      }
    } catch (error) {
      setOutput('Error: Invalid input for selected mode')
    }
  }

  useEffect(() => {
    transform()
  }, [input, mode])

  return (
    <div className="space-y-4">
      <div className="flex space-x-3">
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        >
          <option value="encode">Encode</option>
          <option value="decode">Decode</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {mode === 'encode' ? 'Text to Encode' : 'URL to Decode'}
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={mode === 'encode' ? 'Enter text to URL encode...' : 'Enter URL encoded text to decode...'}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
        />
      </div>

      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {mode === 'encode' ? 'URL Encoded' : 'Decoded Text'}
          </label>
          <div className="flex space-x-2">
            <textarea
              value={output}
              readOnly
              rows={4}
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800 font-mono text-sm"
            />
            <button
              onClick={() => {
                navigator.clipboard.writeText(output)
                alert('Copied to clipboard!')
              }}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors self-start"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// JSON Formatter
function JSONFormatter() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')

  const formatJSON = () => {
    if (!input.trim()) {
      setOutput('')
      setError('')
      return
    }

    try {
      const parsed = JSON.parse(input)
      setOutput(JSON.stringify(parsed, null, 2))
      setError('')
    } catch (err) {
      setError('Invalid JSON: ' + (err as Error).message)
      setOutput('')
    }
  }

  useEffect(() => {
    formatJSON()
  }, [input])

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          JSON Input
        </label>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter JSON to format..."
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 font-mono text-sm"
        />
      </div>

      {error && (
        <div className="text-red-500 text-sm">{error}</div>
      )}

      {output && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Formatted JSON
          </label>
          <div className="flex space-x-2">
            <pre className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg bg-gray-50 dark:bg-dark-800 overflow-auto max-h-96">
              <code className="text-sm">{output}</code>
            </pre>
            <button
              onClick={() => {
                navigator.clipboard.writeText(output)
                alert('Copied to clipboard!')
              }}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors self-start"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const tools: Tool[] = [
  {
    id: 'hash',
    name: 'Hash Generator',
    description: 'Generate MD5, SHA1, SHA256 hashes',
    icon: Hash,
    category: 'Crypto',
    component: HashGenerator
  },
  {
    id: 'colors',
    name: 'Color Palette',
    description: 'Generate color palettes and schemes',
    icon: Palette,
    category: 'Design',
    component: ColorPalette
  },
  {
    id: 'lorem',
    name: 'Lorem Ipsum',
    description: 'Generate placeholder text',
    icon: Type,
    category: 'Text',
    component: LoremGenerator
  },
  {
    id: 'base64',
    name: 'Base64 Tool',
    description: 'Encode and decode Base64 strings',
    icon: Binary,
    category: 'Encoding',
    component: Base64Tool
  },
  {
    id: 'url',
    name: 'URL Encoder/Decoder',
    description: 'Encode and decode URL strings',
    icon: Link2,
    category: 'Encoding',
    component: URLTool
  },
  {
    id: 'json',
    name: 'JSON Formatter',
    description: 'Format and validate JSON data',
    icon: Code2,
    category: 'Data',
    component: JSONFormatter
  }
]

export default function ToolsPanel() {
  const [selectedTool, setSelectedTool] = useState(tools[0])
  const [searchQuery, setSearchQuery] = useState('')

  const filteredTools = tools.filter(tool => 
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const SelectedComponent = selectedTool.component

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Tools List */}
      <div className="card p-4">
        <div className="mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Developer Tools
          </h3>
          <div className="relative">
            {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" /> */}
            {/* <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tools..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
            /> */}
          </div>
        </div>
        
        <div className="space-y-2">
          {filteredTools.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No tools found matching your search
            </div>
          ) : (
            filteredTools.map((tool) => {
              const Icon = tool.icon
              return (
                <motion.button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-all ${
                    selectedTool.id === tool.id
                      ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                      : 'hover:bg-gray-50 dark:hover:bg-dark-700'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon className="h-5 w-5" />
                  <div>
                    <div className="font-medium">{tool.name}</div>
                    <div className="text-xs text-gray-500">{tool.category}</div>
                  </div>
                </motion.button>
              )
            })
          )}
        </div>
      </div>

      {/* Tool Interface */}
      <div className="lg:col-span-3 card p-6">
        <div className="flex items-center space-x-3 mb-6">
          <selectedTool.icon className="h-6 w-6 text-primary-500" />
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {selectedTool.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              {selectedTool.description}
            </p>
          </div>
        </div>

        <SelectedComponent />
      </div>
    </div>
  )
}