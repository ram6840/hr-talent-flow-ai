'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Button from '../ui/Button';

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [stats, setStats] = useState({
    totalJDs: 0,
    totalResumes: 0,
    totalMatches: 0,
  });
  const [loading, setLoading] = useState(true);
  const [pendingPath, setPendingPath] = useState(null);

  useEffect(() => {
    fetchStats();

    // Listen for storage changes to update stats in real-time
    const handleStorageChange = () => {
      fetchStats();
    };

    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom event for same-tab updates
    window.addEventListener('localStorageUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageUpdate', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    // Clear pending path when pathname actually updates
    if (pendingPath && pathname === pendingPath) {
      setPendingPath(null);
    }
  }, [pathname, pendingPath]);

  const fetchStats = async () => {
    try {
      // Read from localStorage first
      const localJDs = JSON.parse(localStorage.getItem('jds') || '[]');
      const localResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
      const localMatches = JSON.parse(localStorage.getItem('matches') || '[]');

      // If localStorage has data, use it; otherwise fallback to API
      let jds = localJDs;
      let resumes = localResumes;
      let matches = localMatches;

      if (jds.length === 0 && resumes.length === 0 && matches.length === 0) {
        // Fallback to API if localStorage is empty
        const [jdsRes, resumesRes, matchesRes] = await Promise.all([
          fetch('/api/jd/list'),
          fetch('/api/resume/list'),
          fetch('/api/matching/list'),
        ]);

        jds = jdsRes.ok ? await jdsRes.json() : [];
        resumes = resumesRes.ok ? await resumesRes.json() : [];
        matches = matchesRes.ok ? await matchesRes.json() : [];
      }

      setStats({
        totalJDs: jds.length,
        totalResumes: resumes.length,
        totalMatches: matches.length,
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      // Fallback to localStorage on error
      try {
        const localJDs = JSON.parse(localStorage.getItem('jds') || '[]');
        const localResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
        const localMatches = JSON.parse(localStorage.getItem('matches') || '[]');
        setStats({
          totalJDs: localJDs.length,
          totalResumes: localResumes.length,
          totalMatches: localMatches.length,
        });
      } catch (localErr) {
        console.error('Failed to read from localStorage:', localErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    router.push('/login');
  };

  const handleNavigation = (path) => {
    setPendingPath(path);
    router.push(path);
  };

  const isActive = (path) => {
    // Use pending path for immediate feedback
    const currentPath = pendingPath || pathname;
    if (path === '/dashboard') {
      return currentPath === '/dashboard';
    }
    return currentPath === path;
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-50 flex flex-col overflow-hidden">
      {/* Top Header - HR Talent Flow AI */}
      <header className="border-b border-slate-700/70 bg-slate-900/60 backdrop-blur px-6 py-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
            HR Talent Flow AI
          </h2>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 border-r border-slate-700/70 bg-slate-900/60 backdrop-blur flex flex-col">
          {/* Sidebar Navigation */}
          <div className="flex-1 p-4 space-y-2 overflow-y-auto">
            <button
              onClick={() => handleNavigation('/dashboard')}
              className={`w-full text-left rounded-xl p-3 transition-all cursor-pointer focus:outline-none focus:ring-0 ${
                isActive('/dashboard') ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 ${isActive('/dashboard') ? 'text-emerald-400' : 'text-cyan-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span className="text-sm font-medium text-slate-300">Dashboard</span>
              </div>
            </button>

            <button
              onClick={() => handleNavigation('/job-descriptions')}
              className={`w-full text-left rounded-xl p-3 transition-all cursor-pointer focus:outline-none focus:ring-0 ${
                isActive('/job-descriptions') ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 ${isActive('/job-descriptions') ? 'text-emerald-400' : 'text-cyan-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm font-medium text-slate-300">Job Descriptions</span>
              </div>
            </button>

            <button
              onClick={() => handleNavigation('/resumes')}
              className={`w-full text-left rounded-xl p-3 transition-all cursor-pointer focus:outline-none focus:ring-0 ${
                isActive('/resumes') ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 ${isActive('/resumes') ? 'text-emerald-400' : 'text-cyan-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-sm font-medium text-slate-300">Resumes</span>
              </div>
            </button>

            <button
              onClick={() => handleNavigation('/matches')}
              className={`w-full text-left rounded-xl p-3 transition-all cursor-pointer focus:outline-none focus:ring-0 ${
                isActive('/matches') ? 'bg-slate-800/80' : 'hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-3">
                <svg className={`w-5 h-5 ${isActive('/matches') ? 'text-emerald-400' : 'text-cyan-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span className="text-sm font-medium text-slate-300">Total Matches</span>
              </div>
            </button>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-700/70">
            <button
              onClick={handleLogout}
              className="w-full text-left rounded-xl p-3 transition-all cursor-pointer hover:bg-slate-800/40"
            >
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1"
                  />
                </svg>
                <span className="text-sm font-medium text-slate-300">Logout</span>
              </div>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 p-6 overflow-hidden flex flex-col">
            <div className="flex-1 flex flex-col overflow-hidden w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

