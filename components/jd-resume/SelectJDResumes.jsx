'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Alert from '../ui/Alert';
import { formatDate } from '../utils/dateFormatter';

export default function SelectJDResumes() {
  const router = useRouter();
  const [jds, setJds] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedJD, setSelectedJD] = useState(null);
  const [selectedResumes, setSelectedResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJDs();
    fetchResumes();
  }, []);

  const fetchJDs = () => {
    try {
      const localJDs = JSON.parse(localStorage.getItem('jds') || '[]');
      setJds(localJDs);
    } catch (err) {
      console.error('Failed to read JDs from localStorage:', err);
    }
  };

  const fetchResumes = () => {
    try {
      const localResumes = JSON.parse(localStorage.getItem('resumes') || '[]');
      setResumes(localResumes);
    } catch (err) {
      console.error('Failed to read resumes from localStorage:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleResumeSelection = (resumeId) => {
    setSelectedResumes(prev =>
      prev.includes(resumeId)
        ? prev.filter(id => id !== resumeId)
        : [...prev, resumeId]
    );
  };

  const handleSubmit = () => {
    if (!selectedJD) {
      setError('Please select a job description.');
      return;
    }

    if (selectedResumes.length === 0) {
      setError('Please select at least one resume.');
      return;
    }

    // Store selections and navigate to matching page
    localStorage.setItem('selectedJD', selectedJD);
    localStorage.setItem('selectedResumes', JSON.stringify(selectedResumes));
    router.push('/matching');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-slate-300">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-400 border-t-transparent" />
          <p className="text-sm">Loading selections...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
          Select JD and Resumes
        </h1>
        <p className="text-sm text-slate-300 max-w-xl">
          Choose one job description and one or more resumes to run a new matching session.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/60 backdrop-blur p-4 sm:p-6 flex-1 flex flex-col min-h-0">
        {error && (
          <Alert type="error" message={error} onClose={() => setError('')} className="mb-4" />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-0">
          {/* JD Selection */}
          <div className="flex flex-col min-h-0">
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 mb-3">Job Description</h3>
            <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1">
              {jds.length === 0 ? (
                <p className="text-slate-400 text-sm">
                  No job descriptions available. Please upload one first.
                </p>
              ) : (
                jds.map((jd) => (
                  <div
                    key={jd.id}
                    onClick={() => setSelectedJD(jd.id)}
                    className={`p-3 sm:p-4 rounded-lg cursor-pointer transition-all border-2 ${
                      selectedJD === jd.id
                        ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_25px_rgba(16,185,129,0.35)]'
                        : 'border-slate-700/80 bg-slate-900/70 hover:border-sky-500/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-50 truncate">
                          {jd.title || jd.filename}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Uploaded: {formatDate(jd.uploadedAt)}
                        </p>
                      </div>
                      {selectedJD === jd.id && (
                        <svg className="w-5 h-5 flex-shrink-0 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Resume Selection */}
          <div className="flex flex-col min-h-0">
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 mb-3">
              Resumes ({selectedResumes.length} selected)
            </h3>
            <div className="space-y-2 flex-1 min-h-0 overflow-y-auto pr-1">
              {resumes.length === 0 ? (
                <p className="text-slate-400 text-sm">
                  No resumes available. Please upload some first.
                </p>
              ) : (
                resumes.map((resume) => (
                  <div
                    key={resume.id}
                    onClick={() => toggleResumeSelection(resume.id)}
                    className={`p-3 sm:p-4 rounded-lg cursor-pointer transition-all border-2 ${
                      selectedResumes.includes(resume.id)
                        ? 'border-emerald-500 bg-emerald-500/10 shadow-[0_0_25px_rgba(16,185,129,0.35)]'
                        : 'border-slate-700/80 bg-slate-900/70 hover:border-sky-500/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-50 truncate">
                          {resume.filename}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          Uploaded: {formatDate(resume.uploadedAt)}
                        </p>
                      </div>
                      {selectedResumes.includes(resume.id) && (
                        <svg className="w-5 h-5 flex-shrink-0 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
          {error && (
            <Alert type="error" message={error} onClose={() => setError('')} className="mb-6" />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* JD Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Description</h3>
              <div className="space-y-2">
                {jds.length === 0 ? (
                  <p className="text-gray-500 text-sm">No job descriptions available. Please upload one first.</p>
                ) : (
                  jds.map((jd) => (
                    <div
                      key={jd.id}
                      onClick={() => setSelectedJD(jd.id)}
                      className={`
                        p-4 border-2 rounded-lg cursor-pointer transition-all
                        ${selectedJD === jd.id
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{jd.title || jd.filename}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Uploaded: {formatDate(jd.uploadedAt)}
                          </p>
                        </div>
                        {selectedJD === jd.id && (
                          <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Resume Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Resumes ({selectedResumes.length} selected)
              </h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {resumes.length === 0 ? (
                  <p className="text-gray-500 text-sm">No resumes available. Please upload some first.</p>
                ) : (
                  resumes.map((resume) => (
                    <div
                      key={resume.id}
                      onClick={() => toggleResumeSelection(resume.id)}
                      className={`
                        p-4 border-2 rounded-lg cursor-pointer transition-all
                        ${selectedResumes.includes(resume.id)
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-gray-200 hover:border-gray-300'
                        }
                      `}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{resume.filename}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            Uploaded: {formatDate(resume.uploadedAt)}
                          </p>
                        </div>
                        {selectedResumes.includes(resume.id) && (
                          <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        <div className="mt-6 flex gap-4">
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!selectedJD || selectedResumes.length === 0}
            className="flex-1"
          >
            Submit for Matching
          </Button>
          <Button
            variant="secondary"
            onClick={() => router.push('/dashboard')}
          >
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

