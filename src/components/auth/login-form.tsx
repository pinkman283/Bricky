'use client';

import React, { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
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
  ShieldCheck,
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
      setError('Please enter your corporate email address');
      return;
    }
    if (!password) {
      setError('Please enter your account password');
      return;
    }

    const formData = new FormData();
    formData.append('email', trimmedEmail);
    formData.append('password', password);

    startTransition(async () => {
      try {
        await loginAction(formData);
      } catch (err: unknown) {
        // Next.js redirect throws a NEXT_REDIRECT digest error which shouldn't be handled as user error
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
    <div className="w-full space-y-6">
      {/* Error Alert Banner */}
      {error && (
        <div
          role="alert"
          className="relative flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900 shadow-xs dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200 animate-fade-in"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-800 dark:text-rose-300">Authentication Failed</p>
            <p className="mt-0.5 text-rose-700 dark:text-rose-400 leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-500 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-100 p-0.5 rounded-md transition-colors"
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
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300 tracking-tight"
          >
            Corporate Email
          </label>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <Mail className="h-4 w-4 text-slate-400 dark:text-slate-500" />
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
              className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-slate-900 placeholder:text-slate-400 shadow-xs transition-all duration-150 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 tracking-tight"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-[11px] font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 hover:underline transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <Lock className="h-4 w-4 text-slate-400 dark:text-slate-500" />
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
              className="block w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-xs font-medium text-slate-900 placeholder:text-slate-400 shadow-xs transition-all duration-150 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/15 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 transition-colors"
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
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400 pt-0.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
              Caps Lock is turned ON
            </p>
          )}
        </div>

        {/* Remember Device Checkbox */}
        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500/30 dark:border-slate-700 dark:bg-slate-900 dark:checked:bg-emerald-600"
            />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Keep me signed in for 7 days
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isPending}
          className="w-full h-10 mt-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs tracking-tight shadow-md shadow-slate-900/10 active:scale-[0.99] transition-all duration-150 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:text-white dark:shadow-emerald-950/40"
        >
          {isPending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Authenticating workspace...</span>
            </span>
          ) : (
            <span className="flex items-center justify-center gap-1.5">
              <span>Sign In to Workspace</span>
              <ArrowRight className="h-3.5 w-3.5 ml-0.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          )}
        </Button>
      </form>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fade-in">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <HelpCircle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Credential Recovery Assistance
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Bricky employs strict cryptographic zero-trust access control. To reset your
                corporate workspace credentials, please contact your System Super Administrator or
                email corporate IT security.
              </p>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Primary Super Administrator:
                </p>
                <p className="font-mono text-emerald-600 dark:text-emerald-400 mt-0.5 text-[11px]">
                  ss@gmail.com
                </p>
              </div>
            </div>
            <div className="mt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForgotModal(false)}
                className="w-full text-xs"
              >
                Return to Login
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
