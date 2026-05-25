'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Plus, Trash2, Copy, Download, Globe, Database, History, Settings, Save } from 'lucide-react'
import { toast } from 'react-hot-toast'

interface APIRequest {
  id: string
  name: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  url: string
  headers: Record<string, string>
  body: string
  createdAt: number
  updatedAt: number
}

interface APIResponse {
  status: number
  statusText: string
  headers: Record<string, string>
  data: any
  time: number
  size: number
}

interface RequestHistoryItem {
  id: string
  requestId: string
  timestamp: number
  status: number
  method: string
  url: string
  time: number
}

const STORAGE_KEY = 'apiTesterRequests'
const HISTORY_KEY = 'apiTesterHistory'
const SETTINGS_KEY = 'apiTesterSettings'

interface AppSettings {
  autoSave: boolean
  timeout: number
  theme: 'light' | 'dark' | 'system'
  maxHistoryItems: number
}

export default function APITester() {
  // Load saved state from localStorage
  const [requests, setRequests] = useState<APIRequest[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : [
        {
          id: '1',
          name: 'Get Users',
          method: 'GET',
          url: 'https://jsonplaceholder.typicode.com/users',
          headers: { 'Content-Type': 'application/json' },
          body: '',
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
      ]
    }
    return []
  })
  
  const [activeRequest, setActiveRequest] = useState<APIRequest | null>(null)
  const [response, setResponse] = useState<APIResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<RequestHistoryItem[]>([])
  const [settings, setSettings] = useState<AppSettings>({
    autoSave: true,
    timeout: 30000,
    theme: 'system',
    maxHistoryItems: 50
  })
  const [showSettings, setShowSettings] = useState(false)

  // Initialize active request when requests load
  useEffect(() => {
    if (requests.length > 0 && !activeRequest) {
      setActiveRequest(requests[0])
    }
  }, [requests, activeRequest])

  // Load history and settings
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedHistory = localStorage.getItem(HISTORY_KEY)
      if (savedHistory) setHistory(JSON.parse(savedHistory))

      const savedSettings = localStorage.getItem(SETTINGS_KEY)
      if (savedSettings) setSettings(JSON.parse(savedSettings))
    }
  }, [])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
    }
  }, [requests])

  const saveHistory = (newHistory: RequestHistoryItem[]) => {
    setHistory(newHistory)
    if (typeof window !== 'undefined') {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory))
    }
  }

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings)
    if (typeof window !== 'undefined') {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings))
    }
  }

  const handleSendRequest = async () => {
    if (!activeRequest) return
    
    setLoading(true)
    setResponse(null)
    const startTime = Date.now()

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), settings.timeout)

      const options: RequestInit = {
        method: activeRequest.method,
        headers: activeRequest.headers,
        signal: controller.signal
      }

      if (['POST', 'PUT', 'PATCH'].includes(activeRequest.method) && activeRequest.body) {
        try {
          options.body = JSON.stringify(JSON.parse(activeRequest.body))
        } catch (e) {
          throw new Error('Invalid JSON in request body.')
        }
      }

      const res = await fetch(activeRequest.url, options)
      clearTimeout(timeoutId)

      const data = await res.json().catch(() => ({})) // Fallback if response isn't JSON
      const responseHeaders: Record<string, string> = {}
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value
      })

      const responseSize = new TextEncoder().encode(JSON.stringify(data)).length
      const responseTime = Date.now() - startTime

      const newResponse: APIResponse = {
        status: res.status,
        statusText: res.statusText,
        headers: responseHeaders,
        data,
        time: responseTime,
        size: responseSize
      }

      setResponse(newResponse)

      // Add to history
      const historyItem: RequestHistoryItem = {
        id: Date.now().toString(),
        requestId: activeRequest.id,
        timestamp: Date.now(),
        status: res.status,
        method: activeRequest.method,
        url: activeRequest.url,
        time: responseTime
      }

      saveHistory([
        historyItem,
        ...history.slice(0, settings.maxHistoryItems - 1)
      ])

      // Update request's updatedAt timestamp
      updateRequest('updatedAt', Date.now())

      toast.success(`Request completed in ${responseTime}ms`, {
        position: 'bottom-right'
      })
    } catch (error: any) {
      console.error('API Request Error:', error)
      const errorTime = Date.now() - startTime
      
      setResponse({
        status: 0,
        statusText: error.name === 'AbortError' ? 'Request Timeout' : 'Network Error',
        headers: {},
        data: { error: error.message || 'Failed to send request' },
        time: errorTime,
        size: 0
      })

      toast.error(error.name === 'AbortError' ? 
        `Request timed out after ${settings.timeout}ms` : 
        'Request failed: ' + (error.message || 'Unknown error'), {
        position: 'bottom-right'
      })
    } finally {
      setLoading(false)
    }
  }

  const addNewRequest = () => {
    const newRequest: APIRequest = {
      id: Date.now().toString(),
      name: 'New Request',
      method: 'GET',
      url: '',
      headers: { 'Content-Type': 'application/json' },
      body: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    setRequests([...requests, newRequest])
    setActiveRequest(newRequest)
  }

  const updateRequest = (field: keyof APIRequest, value: any) => {
    if (!activeRequest) return
    
    const updated = { 
      ...activeRequest, 
      [field]: value,
      updatedAt: field !== 'updatedAt' ? Date.now() : value
    }
    
    setActiveRequest(updated)
    setRequests(requests.map(req => req.id === updated.id ? updated : req))
  }

  const duplicateRequest = (request: APIRequest) => {
    const newRequest = {
      ...request,
      id: Date.now().toString(),
      name: `${request.name} (Copy)`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    setRequests([...requests, newRequest])
    setActiveRequest(newRequest)
    toast.success('Request duplicated')
  }

  const deleteRequest = (id: string) => {
    const filtered = requests.filter(req => req.id !== id)
    setRequests(filtered)
    
    if (activeRequest?.id === id) {
      setActiveRequest(filtered.length > 0 ? filtered[0] : null)
    }
    
    // Clean up history
    saveHistory(history.filter(item => item.requestId !== id))
    
    toast.success('Request deleted')
  }

  const addHeader = () => {
    if (!activeRequest) return
    const headers = { ...activeRequest.headers, '': '' }
    updateRequest('headers', headers)
  }

  const updateHeader = (oldKey: string, newKey: string, value: string) => {
    if (!activeRequest) return
    const headers = { ...activeRequest.headers }
    if (oldKey !== newKey) {
      delete headers[oldKey]
    }
    headers[newKey] = value
    updateRequest('headers', headers)
  }

  const deleteHeader = (key: string) => {
    if (!activeRequest) return
    const headers = { ...activeRequest.headers }
    delete headers[key]
    updateRequest('headers', headers)
  }

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text)
    toast.success(message)
  }

  const downloadResponse = () => {
    if (!response) return
    
    const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `response-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
    toast.success('Response downloaded')
  }

  const clearHistory = () => {
    saveHistory([])
    toast.success('History cleared')
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  if (!activeRequest && requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <button
          onClick={addNewRequest}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Create First Request</span>
        </button>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full p-4">
      {/* Requests Sidebar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Requests</h3>
          <div className="flex space-x-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-500 hover:text-primary-500 transition-colors"
              title="Settings"
            >
              <Settings className="h-4 w-4" />
            </button>
            <button
              onClick={addNewRequest}
              className="p-2 text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors"
              title="Add new request"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        {showSettings && (
          <div className="mb-4 p-4 bg-gray-50 dark:bg-dark-800 rounded-lg">
            <h4 className="font-medium text-gray-900 dark:text-white mb-3">Settings</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm text-gray-700 dark:text-gray-300">Auto-save</label>
                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(e) => saveSettings({...settings, autoSave: e.target.checked})}
                  className="toggle"
                />
              </div>
              <div>
                <label className="text-sm text-gray-700 dark:text-gray-300 mb-1 block">
                  Request Timeout (ms)
                </label>
                <input
                  type="number"
                  value={settings.timeout}
                  onChange={(e) => saveSettings({...settings, timeout: parseInt(e.target.value) || 30000})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 text-sm"
                />
              </div>
              <div>
                <label className="text-sm text-gray-700 dark:text-gray-300 mb-1 block">
                  Max History Items
                </label>
                <input
                  type="number"
                  value={settings.maxHistoryItems}
                  onChange={(e) => saveSettings({...settings, maxHistoryItems: parseInt(e.target.value) || 50})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 text-sm"
                />
              </div>
            </div>
          </div>
        )}
        
        <div className="space-y-2">
          {requests.map((request) => (
            <motion.div
              key={request.id}
              className={`relative rounded-lg overflow-hidden ${
                activeRequest?.id === request.id
                  ? 'ring-2 ring-primary-500'
                  : 'hover:ring-1 hover:ring-gray-300 dark:hover:ring-dark-600'
              }`}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              <button
                onClick={() => setActiveRequest(request)}
                className={`w-full flex items-center justify-between p-3 text-left transition-all ${
                  activeRequest?.id === request.id
                    ? 'bg-primary-50 dark:bg-primary-900/20'
                    : 'hover:bg-gray-50 dark:hover:bg-dark-700'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 overflow-hidden">
                    <span className={`text-xs px-2 py-1 rounded font-medium ${
                      request.method === 'GET' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                      request.method === 'POST' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                      request.method === 'PUT' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300' :
                      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    }`}>
                      {request.method}
                    </span>
                    <p className="text-sm font-medium truncate">{request.name}</p>
                  </div>
                  <p className="text-xs text-gray-500 truncate mt-1">{request.url || 'No URL set'}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Updated: {formatDate(request.updatedAt)}
                  </p>
                </div>
              </button>
              
              <div className="absolute right-2 top-2 flex space-x-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    duplicateRequest(request)
                  }}
                  className="p-1 text-gray-400 hover:text-primary-500 transition-colors"
                  title="Duplicate"
                >
                  <Copy className="h-3 w-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteRequest(request.id)
                  }}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Request Configuration */}
      <div className="lg:col-span-2 space-y-6">
        {/* Request Details */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Request Configuration</h3>
            </div>
            {activeRequest && (
              <div className="text-xs text-gray-500">
                Last updated: {formatDate(activeRequest.updatedAt)}
              </div>
            )}
          </div>
          
          {activeRequest ? (
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Request Name
                </label>
                <input
                  type="text"
                  value={activeRequest.name}
                  onChange={(e) => updateRequest('name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
                  placeholder="Descriptive request name"
                />
              </div>

              {/* Method & URL */}
              <div className="flex space-x-3">
                <select
                  value={activeRequest.method}
                  onChange={(e) => updateRequest('method', e.target.value as any)}
                  className="px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
                
                <input
                  type="url"
                  value={activeRequest.url}
                  onChange={(e) => updateRequest('url', e.target.value)}
                  placeholder="https://api.example.com/endpoint"
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700"
                />
              </div>

              {/* Headers */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Headers
                  </label>
                  <button
                    onClick={addHeader}
                    className="text-sm text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
                  >
                    Add Header
                  </button>
                </div>
                
                <div className="space-y-2">
                  {Object.entries(activeRequest.headers).map(([key, value]) => (
                    <div key={key} className="flex space-x-2">
                      <input
                        type="text"
                        value={key}
                        onChange={(e) => updateHeader(key, e.target.value, value)}
                        placeholder="Header name"
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 text-sm"
                      />
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => updateHeader(key, key, e.target.value)}
                        placeholder="Header value"
                        className="flex-1 px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 text-sm"
                      />
                      <button
                        onClick={() => deleteHeader(key)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Body */}
              {['POST', 'PUT', 'PATCH'].includes(activeRequest.method) && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Request Body
                    </label>
                    <button
                      onClick={() => {
                        try {
                          const parsed = JSON.parse(activeRequest.body)
                          updateRequest('body', JSON.stringify(parsed, null, 2))
                        } catch {
                          toast.error('Invalid JSON')
                        }
                      }}
                      className="text-sm text-primary-500 hover:text-primary-600 dark:hover:text-primary-400"
                    >
                      Format JSON
                    </button>
                  </div>
                  <textarea
                    value={activeRequest.body}
                    onChange={(e) => updateRequest('body', e.target.value)}
                    placeholder='{"key": "value"}'
                    rows={8}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-dark-600 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white dark:bg-dark-700 font-mono text-sm"
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-2">
                <motion.button
                  onClick={handleSendRequest}
                  disabled={loading || !activeRequest.url}
                  className="flex-1 btn-primary flex items-center justify-center space-x-2"
                  whileHover={{ scale: loading ? 1 : 1.02 }}
                  whileTap={{ scale: loading ? 1 : 0.98 }}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Sending...' : 'Send Request'}</span>
                </motion.button>

                <button
                  onClick={() => {
                    updateRequest('updatedAt', Date.now())
                    toast.success('Request saved')
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-dark-600 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center text-gray-500">
                <Globe className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No request selected</p>
              </div>
            </div>
          )}
        </div>

        {/* History Panel */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <History className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Request History</h3>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-sm text-red-500 hover:text-red-600 dark:hover:text-red-400"
              >
                Clear History
              </button>
            )}
          </div>

          {history.length > 0 ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {history.map((item) => (
                <div 
                  key={item.id}
                  className="p-3 border border-gray-200 dark:border-dark-700 rounded-lg hover:bg-gray-50 dark:hover:bg-dark-800 transition-colors cursor-pointer"
                  onClick={() => {
                    const req = requests.find(r => r.id === item.requestId)
                    if (req) setActiveRequest(req)
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs px-2 py-1 rounded font-medium ${
                        item.status >= 200 && item.status < 300 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                        item.status >= 400 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                        'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                      }`}>
                        {item.method} {item.status || '--'}
                      </span>
                      <span className="text-xs text-gray-500">
                        {item.time}ms
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {formatDate(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm mt-1 truncate">{item.url}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-32">
              <div className="text-center text-gray-500">
                <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No history yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Response Panel */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Database className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Response</h3>
          </div>
          
          {response && (
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => copyToClipboard(JSON.stringify(response.data, null, 2), 'Response copied')}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title="Copy response"
              >
                <Copy className="h-4 w-4" />
              </button>
              <button 
                onClick={downloadResponse}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                title="Download response"
              >
                <Download className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <motion.div
              className="flex items-center space-x-3 text-gray-500"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
              <span>Sending request...</span>
            </motion.div>
          </div>
        ) : response ? (
          <div className="space-y-4">
            {/* Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  response.status >= 200 && response.status < 300
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : response.status >= 400
                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                    : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                }`}>
                  {response.status} {response.statusText}
                </span>
                <span className="text-sm text-gray-500">
                  {response.time}ms • {response.size} bytes
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-dark-700">
              <div className="flex space-x-4">
                <button className="px-3 py-2 border-b-2 border-primary-500 text-primary-600 dark:text-primary-400 font-medium">
                  Body
                </button>
                <button className="px-3 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                  Headers
                </button>
              </div>
            </div>

            {/* Response Body */}
            <div className="bg-gray-50 dark:bg-dark-800 rounded-lg p-3 max-h-96 overflow-auto">
              <pre className="text-sm text-gray-900 dark:text-white">
                {JSON.stringify(response.data, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-64">
            <div className="text-center text-gray-500">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Send a request to see the response</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}