'use client';

import React, { useState, useRef, useTransition } from 'react';
import {
  User as UserIcon,
  Mail,
  Lock,
  Shield,
  Upload,
  Trash2,
  Camera,
  Check,
  AlertCircle,
  KeyRound,
  Copy,
  CheckCircle2,
  Calendar,
  Sparkles,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  updateProfileDetailsAction,
  updateAvatarAction,
  removeAvatarAction,
  changePasswordAction,
  type ActionResponse,
} from '@/app/actions/profile-actions';
import type { UserRole } from '@/lib/auth/types';

interface ProfileViewProps {
  user: {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    avatarUrl?: string | null;
    createdAt?: Date | string | null;
    isActive: boolean;
  };
}

export function ProfileView({ user }: ProfileViewProps) {
  // Avatar state
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl || null);
  const [isAvatarPending, startAvatarTransition] = useTransition();
  const [avatarStatus, setAvatarStatus] = useState<ActionResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile details state
  const [fullName, setFullName] = useState(user.fullName || '');
  const [email, setEmail] = useState(user.email || '');
  const [isDetailsPending, startDetailsTransition] = useTransition();
  const [detailsStatus, setDetailsStatus] = useState<ActionResponse | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isPasswordPending, startPasswordTransition] = useTransition();
  const [passwordStatus, setPasswordStatus] = useState<ActionResponse | null>(null);

  // Copy ID feedback
  const [copiedId, setCopiedId] = useState(false);

  const userInitial = fullName?.charAt(0) || user.email?.charAt(0)?.toUpperCase() || 'U';

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarStatus(null);
    const formData = new FormData();
    formData.append('avatar', file);

    startAvatarTransition(async () => {
      const res = await updateAvatarAction(formData);
      setAvatarStatus(res);
      if (res.success && res.avatarUrl) {
        setAvatarUrl(res.avatarUrl);
      }
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    });
  };

  const handleRemoveAvatar = () => {
    setAvatarStatus(null);
    startAvatarTransition(async () => {
      const res = await removeAvatarAction();
      setAvatarStatus(res);
      if (res.success) {
        setAvatarUrl(null);
      }
    });
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDetailsStatus(null);

    const formData = new FormData();
    formData.append('fullName', fullName);
    formData.append('email', email);

    startDetailsTransition(async () => {
      const res = await updateProfileDetailsAction(formData);
      setDetailsStatus(res);
    });
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        success: false,
        error: 'New password and confirmation password do not match.',
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordStatus({
        success: false,
        error: 'New password must be at least 8 characters long.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('currentPassword', currentPassword);
    formData.append('newPassword', newPassword);
    formData.append('confirmPassword', confirmPassword);

    startPasswordTransition(async () => {
      const res = await changePasswordAction(formData);
      setPasswordStatus(res);
      if (res.success) {
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    });
  };

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Active';

  const roleLabels: Record<UserRole, { title: string; desc: string }> = {
    super_admin: {
      title: 'Super Administrator',
      desc: 'Complete root access across database, tenant users, financial accounting, and audit logs.',
    },
    admin: {
      title: 'Administrator',
      desc: 'Administrative control over projects, vendor master, accounting transactions, and reports.',
    },
    project_owner: {
      title: 'Project Owner',
      desc: 'Owner-level oversight across project budgets, contractor milestones, and site progress.',
    },
    accountant: {
      title: 'Lead Accountant',
      desc: 'Full management of ledger journals, expense vouchers, trial balance, and disbursement runs.',
    },
    data_entry: {
      title: 'Site Operator',
      desc: 'Record site expenses, inventory requisitions, material deliveries, and daily vouchers.',
    },
    viewer: {
      title: 'Auditor / Viewer',
      desc: 'Read-only access to analytical financial reports and project status dashboards.',
    },
  };

  const currentRoleInfo = roleLabels[user.role] || {
    title: user.role.toUpperCase(),
    desc: 'Authorized application user.',
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#EDE9FE] dark:border-[#222038] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1C1938] dark:text-white">
            Account Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your personal identity, avatar image, contact credentials, and security preferences.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Badge
            variant="outline"
            className="border-[#7047EB]/30 bg-[#F4F2FF] text-[#7047EB] dark:border-[#7C55F8]/40 dark:bg-[#1E1B38] dark:text-purple-300 font-semibold px-2.5 py-1 text-xs"
          >
            <Shield className="h-3 w-3 mr-1.5" />
            {currentRoleInfo.title}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Account Summary Card */}
        <div className="space-y-6 lg:col-span-1">
          {/* Avatar & Identity Card */}
          <Card className="p-5 sm:p-6 border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] text-center space-y-4">
            <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={fullName}
                  className="w-full h-full object-cover rounded-md border-2 border-[#EDE9FE] dark:border-[#222038] shadow-sm"
                />
              ) : (
                <div className="w-full h-full rounded-md bg-gradient-to-tr from-[#7047EB] to-[#9A75F8] flex items-center justify-center text-white text-3xl sm:text-4xl font-extrabold shadow-md shadow-[#7047EB]/20 border border-white/20">
                  {userInitial}
                </div>
              )}

              {/* Upload Overlay Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAvatarPending}
                className="absolute -bottom-1.5 -right-1.5 h-8 w-8 rounded-md bg-[#7047EB] text-white flex items-center justify-center shadow-md hover:bg-[#5E35DC] transition-all cursor-pointer border-2 border-white dark:border-[#131221] disabled:opacity-50"
                title="Upload Photo"
                aria-label="Upload Photo"
              >
                {isAvatarPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Camera className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarFileChange}
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
            />

            <div>
              <h2 className="text-base font-bold text-[#1C1938] dark:text-white truncate">
                {fullName || 'User Profile'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {email}
              </p>
            </div>

            {/* Avatar Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isAvatarPending}
                className="w-full sm:w-auto h-8 px-3 text-xs rounded-md"
              >
                <Upload className="h-3.5 w-3.5 mr-1.5" />
                Change Photo
              </Button>

              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveAvatar}
                  disabled={isAvatarPending}
                  className="w-full sm:w-auto h-8 px-3 text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Remove
                </Button>
              )}
            </div>

            {avatarStatus && (
              <div
                className={`p-2.5 rounded text-xs text-left flex items-start space-x-2 ${
                  avatarStatus.success
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/40'
                }`}
              >
                {avatarStatus.success ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                )}
                <span>{avatarStatus.message || avatarStatus.error}</span>
              </div>
            )}

            <div className="pt-2 border-t border-[#EDE9FE]/70 dark:border-[#222038]/70 text-[11px] text-slate-400">
              Accepts JPG, PNG, WebP up to 5MB.
            </div>
          </Card>

          {/* Account Meta & Credentials Card */}
          <Card className="p-5 border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Account Metadata
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">System Status</span>
                <span className="inline-flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Active</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Member Since</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {formattedDate}
                </span>
              </div>

              <div className="flex flex-col space-y-1 pt-1 border-t border-[#EDE9FE]/60 dark:border-[#222038]/60">
                <span className="text-slate-500 dark:text-slate-400">Unique User ID</span>
                <div className="flex items-center justify-between rounded bg-[#F8F7FD] dark:bg-[#1A182B] px-2 py-1 text-[11px] font-mono border border-[#EDE9FE] dark:border-[#222038]">
                  <span className="truncate pr-2 text-slate-600 dark:text-slate-400">{user.id}</span>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="p-1 hover:text-[#7047EB] dark:hover:text-purple-300 transition-colors cursor-pointer shrink-0"
                    title="Copy User ID"
                  >
                    {copiedId ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Edit Profile & Security Forms */}
        <div className="space-y-6 lg:col-span-2">
          {/* Section 1: Personal Details */}
          <Card className="p-5 sm:p-6 border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] space-y-5">
            <div className="border-b border-[#EDE9FE]/70 dark:border-[#222038]/70 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1C1938] dark:text-white flex items-center">
                  <UserIcon className="h-4 w-4 mr-2 text-[#7047EB] dark:text-[#8E6BF7]" />
                  Personal Information
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update your display identity and primary communication email.
                </p>
              </div>
            </div>

            <form onSubmit={handleDetailsSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Architect John Doe"
                      required
                      className="pl-9 h-9 text-xs rounded-md"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. john@bricky.io"
                      required
                      className="pl-9 h-9 text-xs rounded-md"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Assigned System Role
                </label>
                <div className="flex items-center justify-between rounded-md border border-[#EDE9FE] dark:border-[#222038] bg-[#FBFBFF] dark:bg-[#16152B] p-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
                      <span>{currentRoleInfo.title}</span>
                      <span className="text-[10px] font-mono uppercase bg-[#7047EB]/10 text-[#7047EB] dark:bg-[#7047EB]/25 dark:text-purple-300 px-1.5 py-0.2 rounded font-bold">
                        {user.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{currentRoleInfo.desc}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono italic">Managed by Admin</span>
                </div>
              </div>

              {detailsStatus && (
                <div
                  className={`p-3 rounded text-xs flex items-start space-x-2.5 ${
                    detailsStatus.success
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40'
                  }`}
                >
                  {detailsStatus.success ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                  )}
                  <span>{detailsStatus.message || detailsStatus.error}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isDetailsPending}
                  className="h-8.5 px-4 text-xs font-semibold rounded-md shadow-xs bg-[#7047EB] hover:bg-[#5E35DC] text-white"
                >
                  {isDetailsPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                      Saving Details...
                    </>
                  ) : (
                    'Save Details'
                  )}
                </Button>
              </div>
            </form>
          </Card>

          {/* Section 2: Security & Password */}
          <Card className="p-5 sm:p-6 border-[#EDE9FE] dark:border-[#222038] bg-white dark:bg-[#131221] space-y-5">
            <div className="border-b border-[#EDE9FE]/70 dark:border-[#222038]/70 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#1C1938] dark:text-white flex items-center">
                  <KeyRound className="h-4 w-4 mr-2 text-[#7047EB] dark:text-[#8E6BF7]" />
                  Password & Security
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Update your authentication credentials to keep your project data safe.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <Input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter existing password"
                    required
                    className="pl-9 pr-9 h-9 text-xs rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    title={showCurrentPassword ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      required
                      minLength={8}
                      className="pl-9 pr-9 h-9 text-xs rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      title={showNewPassword ? 'Hide password' : 'Show password'}
                    >
                      {showNewPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                    <Input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-type new password"
                      required
                      minLength={8}
                      className="pl-9 h-9 text-xs rounded-md"
                    />
                  </div>
                </div>
              </div>

              {passwordStatus && (
                <div
                  className={`p-3 rounded text-xs flex items-start space-x-2.5 ${
                    passwordStatus.success
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/40'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-800/40'
                  }`}
                >
                  {passwordStatus.success ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 mt-0.5" />
                  )}
                  <span>{passwordStatus.message || passwordStatus.error}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isPasswordPending}
                  className="h-8.5 px-4 text-xs font-semibold rounded-md shadow-xs bg-[#7047EB] hover:bg-[#5E35DC] text-white"
                >
                  {isPasswordPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
