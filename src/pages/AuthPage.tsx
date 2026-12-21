import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { toPrivacySafeDisplayName, validateEmail } from '../utils/validation';

interface AuthPageProps {
  initialMode?: 'signin' | 'signup';
  redirectTo?: string;
}

export function AuthPage({ initialMode = 'signin', redirectTo }: AuthPageProps) {
  const { signIn, signUp, quickDemoSignIn, navigate } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'student' | 'staff'>('student');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const destination = redirectTo && redirectTo.startsWith('/') ? redirectTo : '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === 'signin'
          ? await signIn(email, password)
          : await signUp(name, email, password, role);
      if (!result.ok) {
        setError(result.error || 'Authentication failed.');
      } else {
        navigate(destination);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = (userId: string, overridePath?: string) => {
    quickDemoSignIn(userId);
    navigate(overridePath || destination);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        {/* Left: Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {mode === 'signin' ? 'Sign in to CampusFind' : 'Create a demo account'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {mode === 'signin'
              ? 'Manage your listings, saved bookmarks, notifications, and private claims.'
              : 'Stored strictly in your browser for local demo testing.'}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signin'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === 'signup'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-semibold text-slate-900 dark:text-white">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Sam Patel"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {name.trim() && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Public display name shown on listings:{' '}
                      <strong className="text-slate-800 dark:text-white">{toPrivacySafeDisplayName(name)}</strong>
                    </p>
                  )}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-slate-900 dark:text-white">Campus Role</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                    {(['student', 'staff'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        aria-pressed={role === r}
                        className={`rounded-xl border px-3 py-2 text-sm font-semibold capitalize transition ${
                          role === r
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.edu"
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                  ? 'Sign In'
                  : 'Create Local Demo Account'}
            </button>
          </form>

          <p className="mt-4 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            Demo authentication runs locally in your browser with salted SHA-256 hashing. Do not reuse a real campus password here.
          </p>
        </div>

        {/* Right: Quick Demo Accounts */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-6 text-white sm:p-10 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              Instant Demo Access
            </span>
            <h2 className="mt-4 font-display text-xl font-extrabold">
              Explore every role in one click
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-indigo-100/85">
              Switch between Student, Staff, and Moderator accounts to test private claims, 4-digit verification codes, notifications, and restoring removed posts.
            </p>

            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('usr_alex', '/dashboard?tab=outgoing')}
                className="flex w-full items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left transition hover:bg-white/20"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/30 text-blue-200">
                  <UserCheck className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">Alex R. · Student</span>
                  <span className="block text-xs text-indigo-100/80">
                    Accepted claim with 4-digit return code &amp; match alerts.
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('usr_priya', '/dashboard?tab=incoming')}
                className="flex w-full items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left transition hover:bg-white/20"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/30 text-emerald-200">
                  <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">Priya N. · Campus Staff</span>
                  <span className="block text-xs text-indigo-100/80">
                    Incoming claim to accept &amp; generate a 4-digit code.
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleDemoLogin('usr_jordan', '/admin')}
                className="flex w-full items-start gap-3 rounded-2xl border border-white/15 bg-white/10 p-3.5 text-left transition hover:bg-white/20"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/30 text-rose-200">
                  <ShieldAlert className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-white">Jordan L. · Moderator</span>
                  <span className="block text-xs text-indigo-100/80">
                    Unlocks Moderation Panel with 2 flagged demo listings.
                  </span>
                </span>
              </button>
            </div>
          </div>

          <p className="mt-8 border-t border-white/10 pt-4 text-[11px] text-indigo-200/80">
            Manual demo sign-in password: <code className="rounded bg-white/10 px-1.5 py-0.5 text-white">campus-demo</code>
          </p>
        </div>
      </div>
    </div>
  );
}
