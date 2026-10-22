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
  ShieldCheck,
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
      setError('Please enter your workspace email address');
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
        if (err && typeof err === 'object' && 'digest' in err) {
          const digest = String((err as { digest?: string }).digest || '');
          if (digest.startsWith('NEXT_REDIRECT')) {
            throw err;
          }
        }
        const msg = err instanceof Error ? err.message : 'Invalid credentials. Please verify and try again.';
        setError(msg);
      }
    });
  };

  return (
    <div className="w-full space-y-5">
      {/* Premium Specular Error Alert */}
      {error && (
        <div
          role="alert"
          className="relative flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-950/30 p-3.5 text-xs text-rose-200 backdrop-blur-md shadow-[inset_0_1px_0_rgba(244,63,94,0.15)] animate-fade-in"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-300">Authentication Failed</p>
            <p className="mt-0.5 text-rose-300/90 leading-relaxed font-normal">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-400 hover:text-rose-200 p-0.5 transition-colors cursor-pointer"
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
            className="block text-[13px] font-medium text-slate-200 tracking-tight"
          >
            Corporate Email
          </label>
          <div className="group relative flex items-center rounded-xl border border-white/[0.08] bg-[#07090e]/90 transition-all duration-200 hover:border-white/[0.14] focus-within:border-emerald-500/80 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:bg-[#07090e] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.6)]">
            <div className="pointer-events-none pl-3.5 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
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
              className="w-full bg-transparent py-2.5 pl-2.5 pr-4 text-sm font-normal text-slate-100 placeholder:text-slate-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password-input"
              className="block text-[13px] font-medium text-slate-200 tracking-tight"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-xs font-medium text-slate-400 hover:text-emerald-400 transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="group relative flex items-center rounded-xl border border-white/[0.08] bg-[#07090e]/90 transition-all duration-200 hover:border-white/[0.14] focus-within:border-emerald-500/80 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:bg-[#07090e] shadow-[inset_0_1.5px_3px_rgba(0,0,0,0.6)]">
            <div className="pointer-events-none pl-3.5 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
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
              className="w-full bg-transparent py-2.5 pl-2.5 pr-10 text-sm font-normal text-slate-100 placeholder:text-slate-600 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 p-1 rounded-md text-slate-500 hover:text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-colors cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Caps Lock Alert */}
          {capsLockActive && (
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-amber-400 pt-0.5">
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
              className="h-4 w-4 rounded-md border border-white/15 bg-white/[0.04] text-emerald-500 focus:ring-emerald-500/20 focus:ring-offset-0 cursor-pointer transition-colors"
            />
            <span className="text-xs text-slate-400 hover:text-slate-300 transition-colors">
              Remember this device
            </span>
          </label>
        </div>

        {/* Premium Tactile Submit Button */}
        <button
          type="submit"
          disabled={isPending}
          className="group relative w-full h-11 mt-2 rounded-xl bg-gradient-to-b from-emerald-500 via-emerald-600 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 active:brightness-95 active:scale-[0.99] text-white font-medium text-sm tracking-wide shadow-[0_0_24px_rgba(16,185,129,0.25),inset_0_1px_0_rgba(255,255,255,0.25),0_1px_2px_rgba(0,0,0,0.5)] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer border-t border-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Authenticating workspace...</span>
            </>
          ) : (
            <>
              <span>Sign In to Workspace</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      {/* Enterprise Security Micro-Pills */}
      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" />
          <span>256-Bit TLS Encryption</span>
        </span>
        <span className="font-mono text-[10px] text-slate-500">SOC-2 Type II</span>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in">
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d0f17] p-6 shadow-2xl text-left ring-1 ring-white/5">
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <HelpCircle className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <h3 className="text-sm font-semibold text-white">
                Workspace Credential Recovery
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-normal">
                Bricky employs cryptographic zero-trust authentication. To reset your corporate credentials, please contact your primary Super Administrator.
              </p>
              <div className="rounded-xl border border-white/[0.08] bg-[#07090e] p-3 text-xs">
                <p className="text-slate-500 text-[11px]">Authorized Super Admin:</p>
                <p className="font-mono text-emerald-400 font-medium mt-0.5 text-xs">
                  ss@gmail.com
                </p>
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-full h-9 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                Return to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
