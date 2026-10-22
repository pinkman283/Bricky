'use client';

import React, { useState, useTransition } from 'react';
import { loginAction } from '@/app/actions/auth-actions';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  HelpCircle,
  X,
  ArrowRight,
} from 'lucide-react';

interface LoginFormProps {
  initialError?: string;
}

export function LoginForm({ initialError }: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockActive, setCapsLockActive] = useState(false);
  const [error, setError] = useState<string | null>(initialError || null);
  const [isPending, startTransition] = useTransition();
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const handlePasswordKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.getModifierState) {
      setCapsLockActive(e.getModifierState('CapsLock'));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Please enter your email address');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }

    const formData = new FormData();
    formData.append('email', trimmedEmail);
    formData.append('password', password);

    startTransition(async () => {
      try {
        await loginAction(formData);
      } catch (err: unknown) {
        // Next.js redirect throws a NEXT_REDIRECT digest error which should bubble to Next.js router
        if (err && typeof err === 'object' && 'digest' in err) {
          const digest = String((err as { digest?: string }).digest || '');
          if (digest.startsWith('NEXT_REDIRECT')) {
            throw err;
          }
        }
        const msg = err instanceof Error ? err.message : 'Invalid credentials. Please try again.';
        setError(msg);
      }
    });
  };

  return (
    <div className="w-full space-y-5">
      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/40 p-3.5 text-xs text-red-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-red-300">Unable to sign in</p>
            <p className="mt-0.5 text-red-300/90 leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-red-400 hover:text-red-200 p-0.5 transition-colors"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Login Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1.5">
          <label
            htmlFor="email-input"
            className="block text-xs font-medium text-slate-300"
          >
            Email Address
          </label>
          <div className="relative flex items-center rounded-xl border border-slate-800 bg-[#0a0c12] focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/50 transition-colors">
            <div className="pointer-events-none pl-3.5 text-slate-500">
              <Mail className="h-4 w-4" />
            </div>
            <input
              id="email-input"
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              disabled={isPending}
              className="w-full bg-transparent py-2.5 pl-2.5 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password-input"
              className="block text-xs font-medium text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs text-emerald-400 hover:text-emerald-300 hover:underline transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative flex items-center rounded-xl border border-slate-800 bg-[#0a0c12] focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/50 transition-colors">
            <div className="pointer-events-none pl-3.5 text-slate-500">
              <Lock className="h-4 w-4" />
            </div>
            <input
              id="password-input"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handlePasswordKey}
              onKeyUp={handlePasswordKey}
              placeholder="••••••••••••"
              disabled={isPending}
              className="w-full bg-transparent py-2.5 pl-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Caps Lock Indicator */}
          {capsLockActive && (
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-400 pt-0.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Caps Lock is turned ON
            </p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-600 focus:ring-emerald-500/30"
            />
            <span className="text-xs text-slate-400 hover:text-slate-300">
              Keep me signed in
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full h-11 mt-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-medium text-sm transition-all duration-150 shadow-md shadow-emerald-950/60 disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#12151e] p-6 shadow-2xl text-left">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <HelpCircle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-500 hover:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold text-white">
                Password Recovery
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                To reset your credentials, please contact your organization&apos;s Super Administrator or IT security team.
              </p>
              <div className="rounded-xl border border-slate-800 bg-[#0a0c12] p-3 text-xs text-slate-300">
                <p className="text-slate-400 text-[11px]">Primary Super Admin:</p>
                <p className="font-mono text-emerald-400 font-medium mt-0.5">
                  ss@gmail.com
                </p>
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full h-9 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
