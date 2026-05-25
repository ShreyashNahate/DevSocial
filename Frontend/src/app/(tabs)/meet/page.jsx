'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation'; 
import { Users, Video, Plus, ArrowRight, User, Hash } from 'lucide-react';

const Meet = () => {
  const [userName, setUserName] = useState('');
  const [roomName, setRoomName] = useState('');
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setIsLoading(true);
        const res = await axios.get(`${process.env.NEXT_PUBLIC_MEET_API}/rooms`);
        setRooms(Object.keys(res.data));
      } catch (err) {
        setError('Failed to fetch rooms');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRooms();
  }, []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!userName.trim()) {
      alert('Please enter your name first!');
      return;
    }
    if (!roomName.trim()) {
      alert('Please enter a room name');
      return;
    }
    
    try {
      setIsLoading(true);
      const res = await axios.post(`${process.env.NEXT_PUBLIC_MEET_API}/room`, { room: roomName.trim() });
      if (res.data.success) {
        router.push(`/room/${encodeURIComponent(roomName.trim())}?name=${encodeURIComponent(userName.trim())}`);
      } else {
        alert(res.data.error || 'Error creating room');
      }
    } catch (err) {
      alert('Error creating room');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = (room) => {
    if (!userName.trim()) {
      alert('Please enter your name first!');
      return;
    }
    router.push(`/room/${encodeURIComponent(room)}?name=${encodeURIComponent(userName.trim())}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-500 rounded-2xl shadow-lg">
              <Video className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            DevMeet
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-md mx-auto">
            Connect, collaborate, and code together with fellow developers
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Create Room */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <Plus className="h-6 w-6 text-blue-500" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Create Room</h2>
            </div>

            <div className="space-y-6">
              {/* User Name Input */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <User className="h-4 w-4" />
                  Your Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your developer name..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>

              {/* Room Name Input */}
              <div>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Hash className="h-4 w-4" />
                  Room Name
                </label>
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="Enter a unique room name..."
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
              </div>

              {/* Create Button */}
              <button
                onClick={handleCreateRoom}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Plus className="h-5 w-5" />
                )}
                {isLoading ? 'Creating Room...' : 'Create Room'}
              </button>
            </div>
          </div>

          {/* Right Column - Available Rooms */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-3 mb-6">
              <Users className="h-6 w-6 text-green-500" />
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                Available Rooms
                {rooms.length > 0 && (
                  <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                    ({rooms.length} active)
                  </span>
                )}
              </h2>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
                <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="space-y-3">
              {isLoading ? (
                // Loading Skeleton
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-14 bg-gray-200 dark:bg-slate-700 rounded-xl"></div>
                  </div>
                ))
              ) : rooms.length === 0 ? (
                // Empty State
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 text-lg">No active rooms</p>
                  <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                    Be the first to create a room and start collaborating!
                  </p>
                </div>
              ) : (
                // Room List
                rooms.map((room, i) => (
                  <button
                    key={i}
                    onClick={() => handleJoinRoom(room)}
                    disabled={!userName.trim()}
                    className="w-full group flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600 hover:border-blue-200 dark:hover:border-slate-500 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-gray-50 disabled:dark:hover:bg-slate-700"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center">
                        <Video className="h-5 w-5 text-white" />
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {room}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Click to join
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-200" />
                  </button>
                ))
              )}
            </div>

            {/* Quick Tip */}
            {rooms.length > 0 && (
              <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                <p className="text-sm text-blue-700 dark:text-blue-300 text-center">
                  💡 Enter your name above to join any room
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Features Grid */}
        {/* <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="text-center p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Video className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Real-time Video</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">HD quality video calls with fellow developers</p>
          </div>

          <div className="text-center p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700">
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Collaborate</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Share code and ideas in real-time</p>
          </div>

          <div className="text-center p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Hash className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="font-semibold text-gray-800 dark:text-white mb-2">Unlimited Rooms</h3>
            <p className="text-sm text-gray-600 dark:text-gray-300">Create as many rooms as you need</p>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default Meet;