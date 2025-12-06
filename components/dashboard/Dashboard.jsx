'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import Card from '../ui/Card';
import LoadingSpinner from '../ui/LoadingSpinner';
import { formatDate } from '../utils/dateFormatter';

export default function Dashboard() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [stats, setStats] = useState({
    totalJDs: 0,
    totalResumes: 0,
    totalMatches: 0,
  });
  const [jds, setJds] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listLoading, setListLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeSection === 'jds') {
      fetchJDs();
    } else if (activeSection === 'resumes') {
      fetchResumes();
    } else if (activeSection === 'matches') {
      fetchMatches();
    }
  }, [activeSection]);

  const fetchStats = async () => {
    try {
      const [jdsRes, resumesRes, matchesRes] = await Promise.all([
        fetch('/api/jd/list'),
        fetch('/api/resume/list'),
        fetch('/api/matching/list'),
      ]);

      const jds = jdsRes.ok ? await jdsRes.json() : [];
      const resumes = resumesRes.ok ? await resumesRes.json() : [];
      const matches = matchesRes.ok ? await matchesRes.json() : [];

      setStats({
        totalJDs: jds.length,
        totalResumes: resumes.length,
        totalMatches: matches.length,
      });
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchJDs = async () => {
    setListLoading(true);
    try {
      const response = await fetch('/api/jd/list');
      if (response.ok) {
        const data = await response.json();
        setJds(data);
      }
    } catch (err) {
      console.error('Failed to fetch JDs:', err);
    } finally {
      setListLoading(false);
    }
  };

  const fetchResumes = async () => {
    setListLoading(true);
    try {
      const response = await fetch('/api/resume/list');
      if (response.ok) {
        const data = await response.json();
        setResumes(data);
      }
    } catch (err) {
      console.error('Failed to fetch resumes:', err);
    } finally {
      setListLoading(false);
    }
  };

  const fetchMatches = async () => {
    setListLoading(true);
    try {
      const response = await fetch('/api/matching/list');
      if (response.ok) {
        const data = await response.json();
        setMatches(data);
      }
    } catch (err) {
      console.error('Failed to fetch matches:', err);
    } finally {
      setListLoading(false);
    }
  };

  const handleLogout = () => {
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const renderMainContent = () => {
    if (activeSection === 'dashboard') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="mt-2 text-slate-300">Welcome back! Manage your job descriptions and resumes.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <div className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10 cursor-pointer" onClick={() => setActiveSection('jds')}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500/20 to-sky-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-50 mb-2">Job Descriptions</h3>
              <p className="text-3xl sm:text-4xl font-bold text-sky-400 mb-2">{stats.totalJDs}</p>
              <p className="text-sm text-slate-400">Total job descriptions</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 cursor-pointer" onClick={() => setActiveSection('resumes')}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-50 mb-2">Resumes</h3>
              <p className="text-3xl sm:text-4xl font-bold text-cyan-400 mb-2">{stats.totalResumes}</p>
              <p className="text-sm text-slate-400">Total resumes</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/60 p-6 backdrop-blur transition-all hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 cursor-pointer" onClick={() => setActiveSection('matches')}>
            <div className="text-center">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-8 h-8 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-50 mb-2">Total Matches</h3>
              <p className="text-3xl sm:text-4xl font-bold text-emerald-400 mb-2">{stats.totalMatches}</p>
              <p className="text-sm text-slate-400">Total matches</p>
            </div>
          </div>
        </div>
        </div>
      );
    }

    if (activeSection === 'jds') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Job Descriptions
            </h1>
            <p className="mt-2 text-slate-300">View and manage all your job descriptions.</p>
          </div>
          <div className="flex items-center justify-between mb-6">
            <Button variant="primary" onClick={() => router.push('/upload-jd')}>
              Upload JD
            </Button>
          </div>
          <div className="space-y-4">

          {listLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : jds.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur">
              <svg className="mx-auto w-12 h-12 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-400 mb-4">No job descriptions found</p>
              <Button variant="primary" onClick={() => router.push('/upload-jd')}>
                Upload Your First JD
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {jds.map((jd) => (
                <div
                  key={jd.id}
                  className="group rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 backdrop-blur transition-all hover:border-sky-500/50 hover:shadow-lg hover:shadow-sky-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-50 mb-1">{jd.title || jd.filename}</h3>
                      <p className="text-sm text-slate-400">
                        Uploaded: {formatDate(jd.uploadedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      );
    }

    if (activeSection === 'resumes') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Resumes
            </h1>
            <p className="mt-2 text-slate-300">View and manage all uploaded resumes.</p>
          </div>
          <div className="flex items-center justify-between mb-6">
            <Button variant="primary" onClick={() => router.push('/upload-resume')}>
              Upload Resumes
            </Button>
          </div>
          <div className="space-y-4">

          {listLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : resumes.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur">
              <svg className="mx-auto w-12 h-12 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-slate-400 mb-4">No resumes found</p>
              <Button variant="primary" onClick={() => router.push('/upload-resume')}>
                Upload Your First Resume
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="group rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 backdrop-blur transition-all hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-50 mb-1">{resume.filename}</h3>
                      <p className="text-sm text-slate-400">
                        Uploaded: {formatDate(resume.uploadedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      );
    }

    if (activeSection === 'matches') {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              Matches
            </h1>
            <p className="mt-2 text-slate-300">View all your matching results.</p>
          </div>
          <div className="flex items-center justify-between mb-6">
            <Button variant="primary" onClick={() => router.push('/select-jd-resumes')}>
              Start New Matching
            </Button>
          </div>
          <div className="space-y-4">

          {listLoading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="md" />
            </div>
          ) : matches.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur">
              <svg className="mx-auto w-12 h-12 text-slate-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-slate-400 mb-4">No matches found</p>
              <Button variant="primary" onClick={() => router.push('/select-jd-resumes')}>
                Start Your First Matching
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {matches.map((match) => (
                <div
                  key={match.id}
                  className="group rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 backdrop-blur transition-all hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-50 mb-1">
                        Match #{match.id || match.matchId}
                      </h3>
                      <p className="text-sm text-slate-400">
                        Created: {formatDate(match.createdAt || match.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        onClick={() => router.push(`/results?matchId=${match.id || match.matchId}`)}
                      >
                        View Results
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-50 flex flex-col">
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
            onClick={() => setActiveSection('dashboard')}
            className={`w-full text-left rounded-xl p-3 transition-all ${
              activeSection === 'dashboard'
                ? 'bg-slate-800/80 border border-slate-600/50'
                : 'hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-sm font-medium text-slate-300">Dashboard</span>
            </div>
          </button>

          <button
            onClick={() => setActiveSection('jds')}
            className={`w-full text-left rounded-xl p-3 transition-all ${
              activeSection === 'jds'
                ? 'bg-slate-800/80 border border-slate-600/50'
                : 'hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="flex-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">Job Descriptions</span>
                <span className="text-sm font-bold text-sky-400">{stats.totalJDs}</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setActiveSection('resumes')}
            className={`w-full text-left rounded-xl p-3 transition-all ${
              activeSection === 'resumes'
                ? 'bg-slate-800/80 border border-slate-600/50'
                : 'hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <div className="flex-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">Resumes</span>
                <span className="text-sm font-bold text-cyan-400">{stats.totalResumes}</span>
              </div>
            </div>
          </button>

          <button
            onClick={() => setActiveSection('matches')}
            className={`w-full text-left rounded-xl p-3 transition-all ${
              activeSection === 'matches'
                ? 'bg-slate-800/80 border border-slate-600/50'
                : 'hover:bg-slate-800/40'
            }`}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <div className="flex-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-300">Total Matches</span>
                <span className="text-sm font-bold text-emerald-400">{stats.totalMatches}</span>
              </div>
            </div>
          </button>
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-700/70">
            <Button variant="secondary" onClick={handleLogout} className="w-full">
              Logout
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Main Content Area */}
          <main className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              {renderMainContent()}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
