'use client';

import { useState } from 'react';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setSuccess(true);
      } else {
        setError('Failed to send reset link. Please try again.');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-50 relative">
        {/* Copyright - Top Right Corner */}
        <div className="absolute top-4 right-4 z-50 text-[10px] text-slate-500">
          © 2024 HR Talent Flow AI. All rights reserved.
        </div>
        <div className="flex h-screen w-full flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/90 via-slate-950 to-slate-950/95 p-8 shadow-[0_0_60px_rgba(16,185,129,0.45)] backdrop-blur">
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 ring-2 ring-emerald-400/60">
                <svg className="h-7 w-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-semibold text-slate-50">Reset link sent</h2>
              <p className="mt-2 text-sm text-slate-300">
                We've sent a password reset link to{' '}
                <span className="font-semibold text-emerald-300">{email}</span>. Check your inbox and follow
                the instructions to set a new password.
              </p>
            </div>

            <div className="mt-6 flex flex-col items-center gap-3 text-sm text-slate-400">
              <Button
                variant="primary"
                className="w-full max-w-xs bg-emerald-500 hover:bg-emerald-400"
                onClick={() => (window.location.href = '/login')}
              >
                Back to login
              </Button>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                Use a different email
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-slate-50 relative">
      {/* Copyright - Top Right Corner */}
      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 z-50 text-[9px] sm:text-[10px] text-slate-500 px-2">
        © 2024 HR Talent Flow AI. All rights reserved.
      </div>
      <div className="flex min-h-screen w-full flex-col lg:flex-row overflow-hidden justify-center items-center">
        {/* Left hero panel */}
        <div className="relative hidden w-full lg:flex lg:w-1/2 items-stretch overflow-hidden px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:pr-4">
          <div className="relative z-10 flex flex-col justify-between w-full h-full">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/60 px-3 py-1 text-xs font-medium text-slate-200 shadow-sm shadow-slate-900/60 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                AI powered hiring workspace
              </div>
              <h1 className="mt-4 text-2xl sm:text-3xl lg:text-4xl font-semibold leading-tight tracking-tight text-slate-50">
                Smarter hiring,
                <br />
                <span className="text-slate-50">powered by </span>
                <span className="bg-gradient-to-r from-sky-300 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                  HR Talent Flow AI
                </span>
              </h1>
              <p className="mt-3 max-w-md text-xs sm:text-sm text-slate-300/90">
                Upload JDs and resumes, let the AI handle embeddings and similarity scoring, and get the best-matched candidates in seconds.
              </p>

              {/* Removed three-step benefits block to match login hero panel */}
            </div>

            <div className="mt-4 sm:mt-6 grid max-w-md grid-cols-2 gap-2 sm:gap-3 text-[10px] sm:text-xs text-slate-100/90">
              <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-2 sm:p-3 backdrop-blur">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wide text-slate-400">Time saved</p>
                <p className="mt-1 text-lg sm:text-xl font-semibold">3× faster</p>
                <p className="mt-1 text-[9px] sm:text-[10px] text-slate-400">from JD upload to shortlist.</p>
              </div>
              <div className="rounded-xl border border-slate-700/70 bg-slate-900/70 p-2 sm:p-3 backdrop-blur">
                <p className="text-[9px] sm:text-[10px] uppercase tracking-wide text-slate-400">Match quality</p>
                <p className="mt-1 text-lg sm:text-xl font-semibold">↑ 40%</p>
                <p className="mt-1 text-[9px] sm:text-[10px] text-slate-400">better alignment to role fit.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right auth panel */}
        <div className="flex w-full lg:w-1/2 items-center justify-center bg-slate-950/40 px-3 sm:px-4 py-6 sm:py-8 lg:px-8 lg:bg-transparent lg:pl-4 lg:pr-8 lg:py-10">
          <div className="w-full max-w-md rounded-xl sm:rounded-2xl border border-slate-800/80 bg-slate-950/70 p-5 sm:p-6 md:p-7 lg:p-8 shadow-2xl shadow-slate-950/70 backdrop-blur">
            {/* Mobile header */}
            <div className="mb-4 sm:mb-6 flex flex-col items-center text-center lg:hidden">
              <div className="mb-2 sm:mb-3 inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-500 to-sky-500 shadow-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 1010 10A10.011 10.011 0 0012 2z"
                  />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-50">Forgot password</h2>
              <p className="mt-1 text-[10px] sm:text-xs text-slate-400">
                Enter your email and we&apos;ll send you a secure reset link.
              </p>
            </div>

            {error && (
              <Alert type="error" message={error} onClose={() => setError('')} className="mb-4" />
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 md:space-y-6">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-300"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <svg
                      className="h-4 w-4 text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"
                      />
                    </svg>
                  </div>
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 py-2 sm:py-2.5 pl-9 pr-3 text-sm text-slate-50 shadow-sm shadow-slate-950/70 outline-none transition-all placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full rounded-lg bg-emerald-500 py-2 sm:py-2.5 text-sm font-semibold shadow-lg shadow-emerald-500/40 transition-all hover:bg-emerald-400 hover:shadow-xl"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    Sending link...
                  </span>
                ) : (
                  'Send reset link'
                )}
              </Button>
            </form>

            <div className="mt-4 sm:mt-6 text-center text-[11px] sm:text-xs text-slate-400">
              <a href="/login" className="font-medium text-sky-400 hover:text-sky-300">
                Back to login
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
