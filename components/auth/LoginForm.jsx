'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '../ui/Button';
import Alert from '../ui/Alert';
import LoadingSpinner from '../ui/LoadingSpinner';

export default function LoginForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        if (rememberMe) localStorage.setItem('rememberMe', 'true');
        router.push('/dashboard');
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Invalid email or password. Please try again.');
      }
    } catch {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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

              {/* Removed three-step benefits block to simplify hero panel */}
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
            {/* Mobile logo */}
            <div className="mb-4 sm:mb-6 flex flex-col items-center text-center lg:hidden">
              <div className="mb-2 sm:mb-3 inline-flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-lg">
                <svg className="h-6 w-6 sm:h-8 sm:w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-slate-50">Welcome back</h2>
              <p className="mt-1 text-[10px] sm:text-xs text-slate-400">
                Sign in to continue to HR Talent Flow AI
              </p>
            </div>

            {error && (
              <Alert type="error" message={error} onClose={() => setError('')} className="mb-6" />
            )}

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 md:space-y-6">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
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
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 py-2 sm:py-2.5 pl-9 pr-3 text-sm text-slate-50 shadow-sm shadow-slate-950/70 outline-none transition-all placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-300"
                >
                  Password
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
                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                      />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full rounded-lg border border-slate-700 bg-slate-900/60 py-2 sm:py-2.5 pl-9 pr-10 text-sm text-slate-50 shadow-sm shadow-slate-950/70 outline-none transition-all placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/60"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268-2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268-2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Remember / Forgot */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-sky-500 focus:ring-sky-500/60 focus:ring-offset-0"
                  />
                  <label
                    htmlFor="remember-me"
                    className="ml-2 block cursor-pointer text-[11px] sm:text-xs text-slate-300"
                  >
                    Remember me
                  </label>
                </div>
                <a
                  href="/forgot-password"
                  className="text-[11px] sm:text-xs font-medium text-sky-400 transition-colors hover:text-sky-300"
                >
                  Forgot password?
                </a>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="w-full rounded-lg py-2 sm:py-2.5 text-sm font-semibold transition-all"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <LoadingSpinner size="sm" />
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </Button>
            </form>

            {/* Divider / CTA */}
            <div className="mt-4 sm:mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs sm:text-sm">
                  <span className="bg-slate-950/80 px-2 text-[11px] sm:text-xs text-slate-500">
                    Don&apos;t have an account?
                  </span>
                </div>
              </div>
              <div className="mt-4 sm:mt-6 text-center">
                <a
                  href="/register"
                  className="inline-flex items-center text-[11px] sm:text-xs font-medium text-sky-400 transition-colors hover:text-sky-300"
                >
                  Create an account
                  <svg className="ml-1 h-3 w-3 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


