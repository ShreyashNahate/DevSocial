import React, { useState, useEffect } from 'react';

interface LeetCodeStatsProps {
  username: string;
}

interface Stats {
  totalSolved: number;
  easySolved: number;
  mediumSolved: number;
  hardSolved: number;
  acceptanceRate: number;
  ranking: number;
  contributionPoints: number;
  reputation: number;
}

const LeetCodeStats: React.FC<LeetCodeStatsProps> = ({ username }) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;

    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`https://leetcode-stats.tashif.codes/${username}`);
        if (!res.ok) {
          throw new Error(`Failed to fetch stats: ${res.status}`);
        }
        const data: Stats = await res.json();
        setStats(data);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [username]);

  // Skeleton loading component
  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-xl border border-gray-700 animate-pulse mb-4">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="md:w-1/3 flex flex-col items-center justify-center p-4 bg-gray-800/50 rounded-xl">
            <div className="h-7 bg-gray-700 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-700 rounded w-1/2 mb-6"></div>
            <div className="h-24 w-24 bg-gray-700 rounded-full"></div>
          </div>
          
          <div className="md:w-2/3 grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-4">
                <div className="h-6 bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-xl border border-gray-700 mb-4">
        <div className="flex flex-col items-center justify-center py-8 text-red-400">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <h3 className="text-xl font-semibold mb-2">Error Loading Data</h3>
          <p className="text-center">Failed to load LeetCode stats for <span className="font-mono">@{username}</span></p>
          <p className="text-center mt-2 text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  if (!username) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-xl border border-gray-700 mb-4">
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
            </svg>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">LeetCode Stats</h3>
            <p className="text-gray-500">Please provide a LeetCode username to see stats</p>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  // Calculate progress percentages for visualization
  const maxProblems = 2000; // Approximate max problems on LeetCode
  const totalProgress = (stats.totalSolved / maxProblems) * 100;
  const easyMax = 600; // Approximate easy problems
  const mediumMax = 1100; // Approximate medium problems
  const hardMax = 450; // Approximate hard problems
  const easyProgress = (stats.easySolved / easyMax) * 100;
  const mediumProgress = (stats.mediumSolved / mediumMax) * 100;
  const hardProgress = (stats.hardSolved / hardMax) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto p-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-xl border border-gray-700 mb-4">
      <div className="flex flex-col md:flex-row gap-6">
        {/* User Summary Section */}
        <div className="md:w-1/3 flex flex-col items-center justify-center p-6 bg-gray-800/50 rounded-xl">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent mb-2">
            LeetCode Stats
          </h2>
          <p className="text-gray-400 mb-6">@{username}</p>
          
          <div className="relative w-32 h-32 mb-6">
            <svg className="w-full h-full" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle
                className="text-gray-700 stroke-current"
                strokeWidth="10"
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
              />
              {/* Progress circle */}
              <circle
                className="text-orange-500  stroke-current"
                strokeWidth="10"
                strokeLinecap="round"
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (totalProgress / 100) * 251.2}
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{stats.totalSolved}</div>
                <div className="text-xs text-gray-400">Solved</div>
              </div>
            </div>
          </div>
          
          <div className="text-center">
            <div className="text-lg font-semibold text-white">Rank #{stats.ranking?.toLocaleString()}</div>
            <div className="text-sm text-gray-400">Global Ranking</div>
          </div>
        </div>
        
        {/* Stats Grid Section */}
        <div className="md:w-2/3 grid grid-cols-2 md:grid-cols-3 gap-4">
          {/* Easy Problems */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="text-green-400 text-lg font-bold">{stats.easySolved}</div>
              <span className="text-xs px-2 py-1 bg-green-900/30 text-green-400 rounded-full">Easy</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-green-500 h-2 rounded-full" 
                style={{ width: `${easyProgress > 100 ? 100 : easyProgress}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-400 mt-2">Solved</div>
          </div>
          
          {/* Medium Problems */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="text-yellow-400 text-lg font-bold">{stats.mediumSolved}</div>
              <span className="text-xs px-2 py-1 bg-yellow-900/30 text-yellow-400 rounded-full">Medium</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-yellow-500 h-2 rounded-full" 
                style={{ width: `${mediumProgress > 100 ? 100 : mediumProgress}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-400 mt-2">Solved</div>
          </div>
          
          {/* Hard Problems */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="text-red-400 text-lg font-bold">{stats.hardSolved}</div>
              <span className="text-xs px-2 py-1 bg-red-900/30 text-red-400 rounded-full">Hard</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-red-500 h-2 rounded-full" 
                style={{ width: `${hardProgress > 100 ? 100 : hardProgress}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-400 mt-2">Solved</div>
          </div>
          
          {/* Acceptance Rate */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="text-blue-400 text-2xl font-bold mb-2">{stats.acceptanceRate?.toFixed(1)}%</div>
            <div className="text-sm text-gray-400">Acceptance Rate</div>
          </div>
          
          {/* Contribution Points */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="text-purple-400 text-2xl font-bold mb-2">{stats.contributionPoints}</div>
            <div className="text-sm text-gray-400">Contribution Points</div>
          </div>
          
          {/* Reputation */}
          <div className="bg-gray-800/50 rounded-xl p-4 hover:bg-gray-800/70 transition-colors">
            <div className="text-cyan-400 text-2xl font-bold mb-2">{stats.reputation}</div>
            <div className="text-sm text-gray-400">Reputation</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeetCodeStats;