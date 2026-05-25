'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import io from 'socket.io-client';
import { 
  Send, 
  Users, 
  Video, 
  MessageCircle, 
  Wifi, 
  WifiOff, 
  AlertCircle,
  ArrowLeft,
  User,
  Clock
} from 'lucide-react';

const Room = () => {
  const params = useParams();
  const roomId = params.roomId;
  const searchParams = useSearchParams();
  const userName = searchParams.get('name');
  const router = useRouter();
  const messagesEndRef = useRef(null);
  
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [joined, setJoined] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Connect to the Socket.io server
    socketRef.current = io(`${process.env.NEXT_PUBLIC_MEET_API}`, {
      withCredentials: true,
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current.on('connect', () => {
      setConnectionStatus('connected');
      console.log('Connected to server');
    });

    socketRef.current.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    socketRef.current.on('connect_error', (err) => {
      console.error('Connection error:', err);
      setConnectionStatus('error');
    });

    // Listen for chat messages from other users
    socketRef.current.on('chat-message', (data) => {
      setMessages(prev => [
        ...prev,
        { 
          sender: data.name, 
          text: data.message, 
          timestamp: new Date(),
          type: 'user'
        }
      ]);
    });

    // Listen for a new user connection
    socketRef.current.on('user-connected', (username) => {
      setMessages(prev => [
        ...prev,
        {
          sender: 'System',
          text: `${username} joined the room`,
          timestamp: new Date(),
          type: 'system'
        }
      ]);
      setUsers(prev => {
        if (!prev.includes(username)) return [...prev, username];
        return prev;
      });
    });

    // Listen for a user disconnection
    socketRef.current.on('user-disconnected', (username) => {
      setMessages(prev => [
        ...prev,
        {
          sender: 'System',
          text: `${username} left the room`,
          timestamp: new Date(),
          type: 'system'
        }
      ]);
      setUsers(prev => prev.filter(user => user !== username));
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [roomId]);

  useEffect(() => {
    if (userName && connectionStatus === 'connected' && !joined) {
      socketRef.current.emit('new-user', roomId, userName);
      setJoined(true);
      setUsers(prev => {
        if (!prev.includes(userName)) return [...prev, userName];
        return prev;
      });
      setMessages(prev => [
        ...prev,
        {
          sender: 'System',
          text: `You joined the room as ${userName}`,
          timestamp: new Date(),
          type: 'system-join'
        }
      ]);
    }
  }, [userName, roomId, connectionStatus, joined]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (message.trim()) {
      socketRef.current.emit('send-chat-message', roomId, message.trim());
      setMessages(prev => [
        ...prev,
        { 
          sender: userName, 
          text: message.trim(), 
          timestamp: new Date(),
          type: 'own'
        }
      ]);
      setMessage('');
    }
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <Wifi className="h-4 w-4 text-green-500" />;
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-red-500" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-orange-500" />;
      default:
        return <Wifi className="h-4 w-4 text-gray-500" />;
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'disconnected':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'error':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/meet')}
                className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700"
              >
                <ArrowLeft className="h-5 w-5" />
                <span className="font-medium">Back</span>
              </button>
              
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 rounded-xl">
                  <Video className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                    {roomId}
                  </h1>
                  <div className={`flex items-center gap-2 text-sm px-2 py-1 rounded-full border ${getConnectionStatusColor()}`}>
                    {getConnectionStatusIcon()}
                    <span className="capitalize">{connectionStatus}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Online Users */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2">
                <Users className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {users.length} online
                </span>
              </div>
              
              <div className="flex items-center gap-2 bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl px-4 py-2">
                <User className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {userName}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar - Online Users */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-green-500" />
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Online Users ({users.length})
                </h3>
              </div>
              
              <div className="space-y-3">
                {users.map((user, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-xl border border-gray-200 dark:border-slate-600"
                  >
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {user}
                      </p>
                      <p className="text-xs text-green-500 flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        Online
                      </p>
                    </div>
                  </div>
                ))}
                
                {users.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No users online</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden flex flex-col h-[calc(100vh-200px)]">
              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50 dark:bg-slate-900/50">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${
                      msg.type === 'own' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                        msg.type === 'own'
                          ? 'bg-blue-500 text-white rounded-br-none'
                          : msg.type === 'system' || msg.type === 'system-join'
                          ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                          : 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white border border-gray-200 dark:border-slate-600 rounded-bl-none'
                      } shadow-sm`}
                    >
                      {msg.type !== 'system' && msg.type !== 'system-join' && (
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`w-2 h-2 rounded-full ${
                            msg.type === 'own' ? 'bg-blue-200' : 'bg-green-500'
                          }`}></div>
                          <span className={`text-sm font-semibold ${
                            msg.type === 'own' ? 'text-blue-100' : 'text-blue-600 dark:text-blue-400'
                          }`}>
                            {msg.sender}
                          </span>
                        </div>
                      )}
                      
                      <p className="text-sm mb-1">{msg.text}</p>
                      
                      <div className={`flex items-center gap-1 text-xs ${
                        msg.type === 'own' ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        <Clock className="h-3 w-3" />
                        {new Date(msg.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-800">
                <form onSubmit={handleSendMessage} className="flex gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 pr-12"
                    />
                    <MessageCircle className="h-5 w-5 text-gray-400 absolute right-4 top-3.5" />
                  </div>
                  <button
                    type="submit"
                    disabled={!message.trim()}
                    className="px-6 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95 shadow-lg flex items-center gap-2"
                  >
                    <Send className="h-4 w-4" />
                    Send
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Room;