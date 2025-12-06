'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardHome() {
  const router = useRouter();
  const [stats, setStats] = useState({
    totalJDs: 0,
    totalResumes: 0,
    totalMatches: 0,
  });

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
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="mt-2 text-slate-300">Welcome back! Manage your job descriptions and resumes.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div
          className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/20 cursor-pointer"
          onClick={() => router.push('/job-descriptions')}
        >
          <div className="text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center mb-4 group-hover:from-emerald-500/30 group-hover:to-emerald-600/30 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-cyan-400 group-hover:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-50 mb-2">Job Descriptions</h3>
            <p className="text-3xl sm:text-4xl font-bold text-cyan-400 group-hover:text-emerald-400 mb-2">
              {stats.totalJDs}
            </p>
            <p className="text-sm text-slate-400">Total job descriptions</p>
          </div>
        </div>

        <div
          className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/20 cursor-pointer"
          onClick={() => router.push('/resumes')}
        >
          <div className="text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center mb-4 group-hover:from-emerald-500/30 group-hover:to-emerald-600/30 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-cyan-400 group-hover:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-50 mb-2">Resumes</h3>
            <p className="text-3xl sm:text-4xl font-bold text-cyan-400 group-hover:text-emerald-400 mb-2">
              {stats.totalResumes}
            </p>
            <p className="text-sm text-slate-400">Total resumes</p>
          </div>
        </div>

        <div
          className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-emerald-500/60 hover:shadow-lg hover:shadow-emerald-500/20 cursor-pointer"
          onClick={() => router.push('/matches')}
        >
          <div className="text-center">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center mb-4 group-hover:from-emerald-500/30 group-hover:to-emerald-600/30 group-hover:scale-110 transition-transform">
              <svg className="w-8 h-8 text-cyan-400 group-hover:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-50 mb-2">Total Matches</h3>
            <p className="text-3xl sm:text-4xl font-bold text-cyan-400 group-hover:text-emerald-400 mb-2">
              {stats.totalMatches}
            </p>
            <p className="text-sm text-slate-400">Total matches</p>
          </div>
        </div>
      </div>
    </div>
  );
}

