'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import LoadingSpinner from '../ui/LoadingSpinner';
import { formatDate } from '../utils/dateFormatter';

export default function MatchesList() {
  const router = useRouter();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/matching/list');
      if (response.ok) {
        const data = await response.json();
        setMatches(data);
      }
    } catch (err) {
      console.error('Failed to fetch matches:', err);
    } finally {
      setLoading(false);
    }
  };

  // Pagination calculations (no search for now)
  const totalPages = Math.ceil(matches.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMatches = matches.slice(startIndex, endIndex);

  useEffect(() => {
    // Reset to first page when matches list changes
    setCurrentPage(1);
  }, [matches.length]);

  return (
    <div className="space-y-6 flex-1 flex flex-col overflow-hidden">
      {/* Title left, Start Matching button right (no description) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
          Matches
        </h1>
        <Button variant="primary" onClick={() => router.push('/select-jd-resumes')} className="w-full sm:w-auto whitespace-nowrap">
          Start New Matching
        </Button>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur overflow-hidden flex flex-col flex-1 min-h-0">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner size="md" />
          </div>
        ) : (
          <>
            <div className="overflow-y-auto overflow-x-auto flex-1 min-h-0">
              <table className="min-w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-900 border-b border-slate-800">
                  <tr>
                    <th className="px-6 py-3 font-semibold text-slate-200 sticky top-0 bg-slate-900 z-20">Match ID</th>
                    <th className="px-6 py-3 font-semibold text-slate-200 sticky top-0 bg-slate-900 z-20">Created At</th>
                    <th className="px-6 py-3 font-semibold text-slate-200 text-right sticky top-0 bg-slate-900 z-20">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {matches.length === 0 ? (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-0 h-[360px] text-center text-slate-400"
                      >
                        <div className="h-full flex flex-col items-center justify-center gap-3">
                          <svg
                            className="w-12 h-12 text-slate-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span>No matches found</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedMatches.map((match) => (
                      <tr
                        key={match.id}
                        className="border-t border-slate-800 hover:bg-slate-800/40 transition-colors cursor-pointer"
                      >
                        <td className="px-6 py-3 text-slate-50">
                          Match #{match.id || match.matchId}
                        </td>
                        <td className="px-6 py-3 text-slate-400">
                          {formatDate(match.createdAt || match.date)}
                        </td>
                        <td className="px-6 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant="outline"
                            onClick={() => router.push(`/results?matchId=${match.id || match.matchId}`)}
                          >
                            View Results
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {matches.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-900/80">
                <div className="text-sm text-slate-400">
                  Showing {startIndex + 1} to {Math.min(endIndex, matches.length)} of {matches.length} result{matches.length !== 1 ? 's' : ''}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      Previous
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-300">Page</span>
                      <select
                        value={currentPage}
                        onChange={(e) => setCurrentPage(Number(e.target.value))}
                        className="bg-slate-900 border border-slate-700 text-slate-100 text-sm rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      >
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                          <option key={page} value={page}>
                            {page}
                          </option>
                        ))}
                      </select>
                      <span className="text-sm text-slate-300">of {totalPages}</span>
                    </div>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

