'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function ResultsDisplay() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [topN, setTopN] = useState(5);

  useEffect(() => {
    const matchId = searchParams.get('matchId');
    if (matchId) {
      fetchResults(matchId);
    } else {
      setError('Missing match ID.');
      setLoading(false);
    }
  }, [searchParams]);

  const fetchResults = async (matchId) => {
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/matching/results?matchId=${matchId}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      } else {
        setError('Failed to load results.');
      }
    } catch (err) {
      setError('An error occurred while loading results.');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <Card>
            <Alert type="error" message={error} />
            <div className="mt-4">
              <Button variant="primary" onClick={() => router.push('/dashboard')}>
                Back to Dashboard
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const displayedResults = results?.matches?.slice(0, topN) || [];

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <Card title="Matching Results" subtitle="Top matching resumes for the selected job description">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex gap-2">
              <Button
                variant={topN === 5 ? 'primary' : 'secondary'}
                onClick={() => setTopN(5)}
              >
                Top 5
              </Button>
              <Button
                variant={topN === 10 ? 'primary' : 'secondary'}
                onClick={() => setTopN(10)}
              >
                Top 10
              </Button>
            </div>
            <Button variant="secondary" onClick={() => router.push('/dashboard')}>
              Back to Dashboard
            </Button>
          </div>

          {displayedResults.length === 0 ? (
            <Alert type="info" message="No matching results found." />
          ) : (
            <div className="space-y-4">
              {displayedResults.map((match, index) => (
                <div
                  key={match.resumeId}
                  className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-sky-300 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-sky-100 text-sky-500 font-bold">
                          #{index + 1}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {match.resumeName || `Resume ${index + 1}`}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Match Score: <span className={`font-medium px-2 py-1 rounded ${getScoreColor(match.score)}`}>
                              {match.score}%
                            </span>
                          </p>
                        </div>
                      </div>

                      {match.highlights && match.highlights.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Key Highlights:</h4>
                          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                            {match.highlights.map((highlight, idx) => (
                              <li key={idx}>{highlight}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {match.summary && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">Summary:</h4>
                          <p className="text-sm text-gray-600">{match.summary}</p>
                        </div>
                      )}
                    </div>

                    <div className="ml-4">
                      <Button
                        variant="outline"
                        onClick={() => {
                          // TODO: Implement view resume details
                          console.log('View resume:', match.resumeId);
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

