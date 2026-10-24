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
  supportEmail?: string | null;
}

export function LoginForm({ initialError, supportEmail }: LoginFormProps) {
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
        const res = await loginAction(formData);
        if (res?.error) {
          setError(res.error);
        }
      } catch (err: unknown) {
        if (
          err instanceof Error &&
          (err.message === 'NEXT_REDIRECT' ||
            (err as any).digest?.startsWith('NEXT_REDIRECT'))
        ) {
          return;
        }
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('An unexpected error occurred during login');
        }
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Dynamic Validation Alerts */}
      {error && (
        <div className="flex items-center space-x-2.5 rounded-md border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs text-rose-300 animate-fade-in">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span className="flex-1 font-medium">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Email Field */}
        <div className="space-y-1">
          <label
            htmlFor="email-input"
            className="block text-xs font-semibold text-slate-200 tracking-tight"
          >
            Email
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-[#8E6BF7] transition-colors z-10">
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
              className="block w-full rounded-md border border-white/[0.08] bg-[#0A0816] py-2 pl-9 pr-4 text-xs font-normal text-slate-100 placeholder:text-slate-600 transition-all duration-150 hover:border-white/[0.14] focus:border-[#7047EB] focus:ring-1 focus:ring-[#7047EB]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 shadow-inner"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password-input"
              className="block text-xs font-semibold text-slate-200 tracking-tight"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-[11px] font-medium text-slate-400 hover:text-[#8E6BF7] transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 group-focus-within:text-[#8E6BF7] transition-colors z-10">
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
              className="block w-full rounded-md border border-white/[0.08] bg-[#0A0816] py-2 pl-9 pr-10 text-xs font-normal text-slate-100 placeholder:text-slate-600 transition-all duration-150 hover:border-white/[0.14] focus:border-[#7047EB] focus:ring-1 focus:ring-[#7047EB]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 shadow-inner"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-300 focus:outline-none transition-colors cursor-pointer z-10"
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Caps Lock Alert */}
          {capsLockActive && (
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-amber-400 pt-0.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Caps Lock is enabled
            </p>
          )}
        </div>

        {/* Remember Me Option */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded border border-white/15 bg-white/[0.04] text-[#7047EB] focus:ring-[#7047EB]/25 cursor-pointer"
            />
            <span className="text-[11px] text-slate-400 hover:text-slate-300 transition-colors">
              Remember this device
            </span>
          </label>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          className="group relative w-full h-9.5 mt-2 rounded-md bg-[#7047EB] hover:bg-[#5E35DC] active:brightness-95 active:scale-[0.99] text-white font-semibold text-xs tracking-wide shadow-sm transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-white" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-sm rounded-md border border-white/10 bg-[#131224] p-5 shadow-2xl text-left ring-1 ring-white/5">
            <div className="flex items-start justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#7047EB]/15 text-[#8E6BF7] border border-[#7047EB]/30">
                <HelpCircle className="h-4.5 w-4.5" />
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3.5 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">
                Reset Password
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Please contact your system administrator to reset your password or access credentials.
              </p>
              <div className="rounded-md border border-white/[0.08] bg-[#0A0816] p-2.5 text-xs">
                <p className="text-slate-500 text-[10px]">Administrator Contact:</p>
                <p className="font-mono text-[#8E6BF7] font-medium mt-0.5 text-xs">
                  {supportEmail || 'support@bricky.construction'}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full h-8.5 rounded-md border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
