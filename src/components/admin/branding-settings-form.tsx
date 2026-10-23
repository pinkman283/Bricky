'use client';

import React, { useState, useRef, useTransition, useEffect } from 'react';
import {
  Palette,
  Upload,
  Trash2,
  Check,
  RefreshCw,
  Building2,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Loader2,
  PanelLeftClose,
  ShieldCheck,
  Info,
  Globe,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { updateBrandingAction, type BrandingActionResponse } from '@/app/actions/admin-actions';
import type { BrandingSetting } from '@/lib/db/schema/branding';

interface BrandingSettingsFormProps {
  initialBranding: BrandingSetting;
}

// Curated enterprise color presets
const PRIMARY_SWATCHES = [
  { label: 'Construction Teal', hex: '#0f766e' },
  { label: 'FinSet Violet', hex: '#7047eb' },
  { label: 'Executive Navy', hex: '#1e3a8a' },
  { label: 'Carbon Slate', hex: '#1e293b' },
  { label: 'Modern Emerald', hex: '#059669' },
  { label: 'Steel Cobalt', hex: '#2563eb' },
];

const ACCENT_SWATCHES = [
  { label: 'Safety Orange', hex: '#f97316' },
  { label: 'Industrial Amber', hex: '#d97706' },
  { label: 'Vibrant Coral', hex: '#f43f5e' },
  { label: 'Signal Blue', hex: '#0284c7' },
  { label: 'Bright Teal', hex: '#14b8a6' },
];

function applyClientFavicon(rawUrl: string | null) {
  if (typeof document === 'undefined') return;
  const targetUrl = rawUrl
    ? (rawUrl.includes('?') ? `${rawUrl}&v=${Date.now()}` : `${rawUrl}?v=${Date.now()}`)
    : '/favicon.svg';

  const lower = (rawUrl || '').toLowerCase();
  let mimeType = 'image/x-icon';
  if (lower.endsWith('.svg')) mimeType = 'image/svg+xml';
  else if (lower.endsWith('.png')) mimeType = 'image/png';
  else if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.jfif')) mimeType = 'image/jpeg';
  else if (lower.endsWith('.webp')) mimeType = 'image/webp';
  else if (lower.endsWith('.gif')) mimeType = 'image/gif';

  // Safely update existing link elements in place without detaching them from the DOM
  const existingIcons = document.querySelectorAll<HTMLLinkElement>("link[rel*='icon']");
  if (existingIcons.length > 0) {
    existingIcons.forEach((el) => {
      el.href = targetUrl;
      el.type = mimeType;
    });
  } else {
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = mimeType;
    link.href = targetUrl;
    link.setAttribute('sizes', 'any');
    document.head.appendChild(link);
  }
}

export function BrandingSettingsForm({ initialBranding }: BrandingSettingsFormProps) {

  // Form state
  const [appName, setAppName] = useState(initialBranding.appName || 'Bricky');
  const [appDescription, setAppDescription] = useState(initialBranding.appDescription || '');
  const [supportEmail, setSupportEmail] = useState(initialBranding.supportEmail || '');
  const [primaryColor, setPrimaryColor] = useState(initialBranding.primaryColor || '#0f766e');
  const [accentColor, setAccentColor] = useState(initialBranding.accentColor || '#f97316');
  const [sidebarBg, setSidebarBg] = useState(initialBranding.sidebarBg || 'dark');

  // Logo state
  const [logoUrl, setLogoUrl] = useState<string | null>(initialBranding.logoUrl || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [isRemovingLogo, setIsRemovingLogo] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customLogoUrl, setCustomLogoUrl] = useState('');

  // Favicon state
  const [faviconUrl, setFaviconUrl] = useState<string | null>(initialBranding.faviconUrl || null);
  const [selectedFaviconFile, setSelectedFaviconFile] = useState<File | null>(null);
  const [faviconPreviewUrl, setFaviconPreviewUrl] = useState<string | null>(null);
  const [isRemovingFavicon, setIsRemovingFavicon] = useState(false);
  const [showFaviconUrlInput, setShowFaviconUrlInput] = useState(false);
  const [customFaviconUrl, setCustomFaviconUrl] = useState('');
  const [isFaviconDragging, setIsFaviconDragging] = useState(false);

  // UI state
  const [previewTab, setPreviewTab] = useState<'app' | 'auth'>('app');
  const [previewCollapsed, setPreviewCollapsed] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [actionStatus, setActionStatus] = useState<BrandingActionResponse | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  // Active logo to show in preview
  const activeLogo = isRemovingLogo ? null : filePreviewUrl || (showUrlInput && customLogoUrl ? customLogoUrl : logoUrl);
  const activeFavicon = isRemovingFavicon
    ? null
    : faviconPreviewUrl || (showFaviconUrlInput && customFaviconUrl ? customFaviconUrl : faviconUrl) || activeLogo || '/favicon.svg';
  const brandInitial = appName.trim().charAt(0).toUpperCase() || 'B';

  // Handle logo file selection
  const handleFileChange = (file: File | null) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setActionStatus({
        success: false,
        error: 'File size exceeds 5MB limit. Please choose a smaller image.',
      });
      return;
    }

    setSelectedFile(file);
    setIsRemovingLogo(false);

    // Create object URL for instant preview
    const url = URL.createObjectURL(file);
    setFilePreviewUrl(url);
    setActionStatus(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveLogo = () => {
    setIsRemovingLogo(true);
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setCustomLogoUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setActionStatus(null);
  };

  // Handle favicon file selection
  const handleFaviconFileChange = (file: File | null) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setActionStatus({
        success: false,
        error: 'Favicon file size exceeds 5MB limit. Please choose a smaller image.',
      });
      return;
    }

    setSelectedFaviconFile(file);
    setIsRemovingFavicon(false);

    const url = URL.createObjectURL(file);
    setFaviconPreviewUrl(url);
    setActionStatus(null);
  };

  const handleFaviconDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsFaviconDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFaviconFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleRemoveFavicon = () => {
    setIsRemovingFavicon(true);
    setSelectedFaviconFile(null);
    setFaviconPreviewUrl(null);
    setCustomFaviconUrl('');
    if (faviconInputRef.current) {
      faviconInputRef.current.value = '';
    }
    setActionStatus(null);
  };

  const handleResetForm = () => {
    setAppName(initialBranding.appName || 'Bricky');
    setAppDescription(initialBranding.appDescription || '');
    setSupportEmail(initialBranding.supportEmail || '');
    setPrimaryColor(initialBranding.primaryColor || '#0f766e');
    setAccentColor(initialBranding.accentColor || '#f97316');
    setSidebarBg(initialBranding.sidebarBg || 'dark');
    setLogoUrl(initialBranding.logoUrl || null);
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setIsRemovingLogo(false);
    setShowUrlInput(false);
    setCustomLogoUrl('');

    // Reset favicon
    setFaviconUrl(initialBranding.faviconUrl || null);
    setSelectedFaviconFile(null);
    setFaviconPreviewUrl(null);
    setIsRemovingFavicon(false);
    setShowFaviconUrlInput(false);
    setCustomFaviconUrl('');

    setActionStatus(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionStatus(null);

    const formData = new FormData();
    formData.append('appName', appName);
    formData.append('appDescription', appDescription);
    formData.append('supportEmail', supportEmail);
    formData.append('primaryColor', primaryColor);
    formData.append('accentColor', accentColor);
    formData.append('sidebarBg', sidebarBg);

    // Logo resolution
    if (isRemovingLogo) {
      formData.append('removeLogo', 'true');
    } else if (selectedFile) {
      formData.append('logoFile', selectedFile);
    } else if (showUrlInput && customLogoUrl.trim()) {
      formData.append('logoUrl', customLogoUrl.trim());
    } else if (logoUrl) {
      formData.append('logoUrl', logoUrl);
    }

    // Favicon resolution
    if (isRemovingFavicon) {
      formData.append('removeFavicon', 'true');
    } else if (selectedFaviconFile) {
      formData.append('faviconFile', selectedFaviconFile);
    } else if (showFaviconUrlInput && customFaviconUrl.trim()) {
      formData.append('faviconUrl', customFaviconUrl.trim());
    } else if (faviconUrl) {
      formData.append('faviconUrl', faviconUrl);
    }

    startTransition(async () => {
      try {
        const res = await updateBrandingAction(formData);
        setActionStatus(res);

        if (res.success) {
          if (isRemovingLogo) {
            setLogoUrl(null);
            setIsRemovingLogo(false);
          } else if (res.branding && typeof res.branding === 'object' && 'logoUrl' in res.branding) {
            setLogoUrl(res.branding.logoUrl as string | null);
            setSelectedFile(null);
            setFilePreviewUrl(null);
          }

          if (isRemovingFavicon) {
            setFaviconUrl(null);
            setIsRemovingFavicon(false);
            applyClientFavicon(null);
          } else if (res.branding && typeof res.branding === 'object' && 'faviconUrl' in res.branding) {
            const newFav = res.branding.faviconUrl as string | null;
            setFaviconUrl(newFav);
            setSelectedFaviconFile(null);
            setFaviconPreviewUrl(null);
            applyClientFavicon(newFav);
          }
        }
      } catch (err) {
        setActionStatus({
          success: false,
          error:
            err instanceof Error
              ? err.message
              : 'Failed to upload branding assets. Please verify the file size is under 5MB.',
        });
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="space-y-1">
          <div className="flex items-center space-x-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Branding & Identity
            </h1>
            <Badge variant="outline" className="text-[11px] font-medium border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50">
              System Settings
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Configure application identity, corporate logo, typography names, and theme colors.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetForm}
            disabled={isPending}
            className="text-xs h-8 border-slate-200 dark:border-slate-800 cursor-pointer"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5 text-slate-400" />
            Discard Changes
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={isPending}
            className="text-xs h-8 bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 font-medium px-4 shadow-2xs cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="mr-1.5 h-3.5 w-3.5" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Status Feedback Toast/Banner */}
      {actionStatus && (
        <div
          role="alert"
          className={`flex items-start justify-between rounded-lg p-3.5 text-xs animate-fade-in ${
            actionStatus.success
              ? 'border border-emerald-200/80 bg-emerald-50/80 text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/20 dark:text-emerald-300'
              : 'border border-rose-200/80 bg-rose-50/80 text-rose-900 dark:border-rose-900/40 dark:bg-rose-950/20 dark:text-rose-300'
          }`}
        >
          <div className="flex items-start space-x-2.5">
            {actionStatus.success ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">{actionStatus.success ? 'Success' : 'Attention required'}</p>
              <p className="mt-0.5 text-[11px] opacity-90">{actionStatus.message || actionStatus.error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActionStatus(null)}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
          >
            &times;
          </button>
        </div>
      )}

      {/* Main Grid: Form Left (7 cols), Real-time Live Preview Right (5 cols on lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Settings (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Brand Identity & Logo */}
          <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131221] shadow-2xs">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <Building2 className="h-4 w-4 text-slate-500" />
                <CardTitle className="text-sm font-semibold text-slate-900 dark:text-white">
                  Brand Identity
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Set your company name, description, and visual logo mark.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              {/* Brand Name Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="brand-name" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Application / Brand Name <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">
                    {appName.length}/50
                  </span>
                </div>
                <Input
                  id="brand-name"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value.slice(0, 50))}
                  placeholder="e.g., Bricky or Acme Construction"
                  required
                  className="text-xs h-9 font-medium"
                />
                <p className="text-[11px] text-slate-400">
                  Visible in the sidebar, navigation bar, document headers, and browser title.
                </p>
              </div>

              {/* Tagline / Subtitle */}
              <div className="space-y-1.5">
                <label htmlFor="brand-tagline" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Tagline / System Description
                </label>
                <Input
                  id="brand-tagline"
                  value={appDescription}
                  onChange={(e) => setAppDescription(e.target.value)}
                  placeholder="e.g., Construction Accounting & Financial Lifecycle Management"
                  className="text-xs h-9"
                />
                <p className="text-[11px] text-slate-400">
                  Displayed on the authentication screen and export reports.
                </p>
              </div>

              {/* Logo Asset Manager */}
              <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                  Brand Logo
                </label>

                {/* If logo is present and not marked for removal */}
                {activeLogo ? (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30 gap-3">
                    <div className="flex items-center space-x-3.5">
                      <div className="h-12 w-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 flex items-center justify-center p-1.5 shadow-2xs overflow-hidden shrink-0">
                        <img
                          src={activeLogo}
                          alt={appName}
                          className="h-full w-full object-contain rounded-lg"
                          onError={(e) => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                          {selectedFile ? selectedFile.name : 'Current Brand Logo'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {selectedFile
                            ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                            : 'Active across navigation and login screens'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs h-8 border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5 mr-1 text-slate-500" />
                        Replace
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRemoveLogo}
                        className="text-xs h-8 text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        title="Remove logo and use brand monogram"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-1" />
                        Remove Logo
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Dropzone / Upload Box when no logo is set */
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-lg p-5 text-center transition-all ${
                      isDragging
                        ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20'
                    }`}
                  >
                    <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mb-2.5">
                      <Upload className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                        >
                          Click to upload
                        </button>{' '}
                        or drag and drop your logo
                      </p>
                      <p className="text-[11px] text-slate-400">
                        PNG, SVG, JPG, or WebP (max. 5MB)
                      </p>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif,image/x-icon"
                  className="hidden"
                  onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                />

                {/* Advanced: Toggle External URL */}
                <div className="pt-1.5 flex items-center justify-between text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline font-medium cursor-pointer flex items-center space-x-1"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>{showUrlInput ? 'Hide URL input' : 'Or specify external image URL'}</span>
                  </button>
                  <span className="text-slate-400">
                    {activeLogo ? 'Custom logo active' : 'Default text monogram active'}
                  </span>
                </div>

                {showUrlInput && (
                  <div className="pt-2 animate-fade-in space-y-1">
                    <Input
                      type="url"
                      placeholder="https://example.com/assets/logo.png"
                      value={customLogoUrl}
                      onChange={(e) => {
                        setCustomLogoUrl(e.target.value);
                        if (e.target.value.trim()) {
                          setIsRemovingLogo(false);
                        }
                      }}
                      className="text-xs font-mono h-8.5"
                    />
                    <p className="text-[10px] text-slate-400">
                      Provide a direct HTTPS image URL from your company CDN.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Favicon & Browser Icon */}
          <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131221] shadow-2xs" id="favicon">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <Globe className="h-4 w-4 text-slate-500" />
                <CardTitle className="text-sm font-semibold text-slate-900 dark:text-white">
                  Favicon & Browser Icon
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Set the icon displayed in browser tabs, address bars, bookmarks, and mobile home screen shortcuts.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-4">
              {/* If favicon is present and not marked for removal */}
              {activeFavicon && !isRemovingFavicon && (faviconPreviewUrl || (showFaviconUrlInput && customFaviconUrl) || faviconUrl) ? (
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/30 gap-3">
                  <div className="flex items-center space-x-3.5">
                    <div className="h-12 w-12 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 flex items-center justify-center p-1.5 shadow-2xs overflow-hidden shrink-0">
                      <img
                        src={activeFavicon}
                        alt="Favicon preview"
                        className="h-8 w-8 object-contain rounded-lg"
                        onError={(e) => {
                          (e.currentTarget as HTMLElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[200px]">
                        {selectedFaviconFile ? selectedFaviconFile.name : 'Custom Organization Favicon'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {selectedFaviconFile
                          ? `${(selectedFaviconFile.size / 1024).toFixed(1)} KB`
                          : 'Active in browser tabs and bookmarks'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => faviconInputRef.current?.click()}
                      className="text-xs h-8 border-slate-200 dark:border-slate-700 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 mr-1 text-slate-500" />
                      Replace
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleRemoveFavicon}
                      className="text-xs h-8 text-rose-600 hover:text-rose-700 border-rose-200 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                      title="Remove favicon and use default system icon"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1" />
                      Remove Favicon
                    </Button>
                  </div>
                </div>
              ) : (
                /* Dropzone / Upload Box for Favicon */
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsFaviconDragging(true);
                  }}
                  onDragLeave={() => setIsFaviconDragging(false)}
                  onDrop={handleFaviconDrop}
                  className={`border-2 border-dashed rounded-lg p-5 text-center transition-all ${
                    isFaviconDragging
                      ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-900/20'
                  }`}
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 mb-2.5">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <button
                        type="button"
                        onClick={() => faviconInputRef.current?.click()}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                      >
                        Click to upload
                      </button>{' '}
                      or drag and drop your favicon
                    </p>
                    <p className="text-[11px] text-slate-400">
                      ICO, PNG, SVG, or WebP square icon (recommended 32x32 or 64x64px, max 5MB)
                    </p>
                  </div>
                </div>
              )}

              <input
                ref={faviconInputRef}
                type="file"
                accept="image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml,image/webp,image/jpeg"
                className="hidden"
                onChange={(e) => handleFaviconFileChange(e.target.files?.[0] || null)}
              />

              {/* Advanced: Toggle External URL */}
              <div className="pt-1.5 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setShowFaviconUrlInput(!showFaviconUrlInput)}
                  className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 underline font-medium cursor-pointer flex items-center space-x-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  <span>{showFaviconUrlInput ? 'Hide URL input' : 'Or specify external favicon URL'}</span>
                </button>
                <span className="text-slate-400">
                  {faviconUrl || selectedFaviconFile || (showFaviconUrlInput && customFaviconUrl)
                    ? 'Custom favicon active'
                    : 'Falling back to brand logo / default'}
                </span>
              </div>

              {showFaviconUrlInput && (
                <div className="pt-2 animate-fade-in space-y-1">
                  <Input
                    type="url"
                    placeholder="https://example.com/assets/favicon.ico"
                    value={customFaviconUrl}
                    onChange={(e) => {
                      setCustomFaviconUrl(e.target.value);
                      if (e.target.value.trim()) {
                        setIsRemovingFavicon(false);
                      }
                    }}
                    className="text-xs font-mono h-8.5"
                  />
                  <p className="text-[10px] text-slate-400">
                    Provide a direct HTTPS URL to an .ico, .svg, or .png file.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Card 3: Theme Colors & Appearance */}
          <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131221] shadow-2xs">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <Palette className="h-4 w-4 text-slate-500" />
                <CardTitle className="text-sm font-semibold text-slate-900 dark:text-white">
                  Color & Theme Palette
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Customize key brand accents and navigation background styles.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              {/* Primary Color */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Primary Brand Color
                  </label>
                  <span className="text-[11px] font-mono font-medium text-slate-500">
                    {primaryColor}
                  </span>
                </div>

                {/* Swatches */}
                <div className="grid grid-cols-6 gap-2">
                  {PRIMARY_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setPrimaryColor(swatch.hex)}
                      className={`group relative flex h-8 w-full items-center justify-center rounded-md border transition-all cursor-pointer ${
                        primaryColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'border-slate-900 dark:border-white ring-2 ring-slate-900/10 dark:ring-white/20'
                          : 'border-slate-200/80 dark:border-slate-700/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                      title={swatch.label}
                    >
                      {primaryColor.toLowerCase() === swatch.hex.toLowerCase() && (
                        <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom Hex Picker Input */}
                <div className="flex items-center space-x-2 pt-1">
                  <div className="relative flex items-center">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-8 w-9 cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <Input
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    placeholder="#0f766e"
                    className="text-xs font-mono h-8 flex-1 uppercase"
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Accent Color
                  </label>
                  <span className="text-[11px] font-mono font-medium text-slate-500">
                    {accentColor}
                  </span>
                </div>

                {/* Accent Swatches */}
                <div className="grid grid-cols-5 gap-2">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.hex}
                      type="button"
                      onClick={() => setAccentColor(swatch.hex)}
                      className={`group relative flex h-8 w-full items-center justify-center rounded-md border transition-all cursor-pointer ${
                        accentColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'border-slate-900 dark:border-white ring-2 ring-slate-900/10 dark:ring-white/20'
                          : 'border-slate-200/80 dark:border-slate-700/80 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                      title={swatch.label}
                    >
                      {accentColor.toLowerCase() === swatch.hex.toLowerCase() && (
                        <Check className="h-3.5 w-3.5 text-white drop-shadow-xs" />
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom Accent Hex Input */}
                <div className="flex items-center space-x-2 pt-1">
                  <div className="relative flex items-center">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-8 w-9 cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 p-0.5 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <Input
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    placeholder="#f97316"
                    className="text-xs font-mono h-8 flex-1 uppercase"
                  />
                </div>
              </div>

              {/* Sidebar Background Style Selector */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                  Sidebar Navigation Theme
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'dark', label: 'Obsidian Dark', sub: 'High contrast dark navigation', bg: 'bg-[#100F1F]' },
                    { id: 'brand', label: 'Brand Tone', sub: 'Tinted to your primary color', bg: 'bg-[#0f2d29]' },
                    { id: 'light', label: 'Clean Light', sub: 'Minimal white navigation', bg: 'bg-white' },
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSidebarBg(option.id)}
                      className={`flex flex-col text-left p-3 rounded-lg border transition-all cursor-pointer ${
                        sidebarBg === option.id
                          ? 'border-indigo-600 dark:border-indigo-400 ring-2 ring-indigo-500/10 dark:ring-indigo-400/20 bg-indigo-50/30 dark:bg-indigo-950/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5 w-full">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {option.label}
                        </span>
                        <div
                          className={`h-3 w-3 rounded-full border border-slate-300 dark:border-slate-600 ${option.bg}`}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        {option.sub}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Support & Contact */}
          <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131221] shadow-2xs">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center space-x-2">
                <Info className="h-4 w-4 text-slate-500" />
                <CardTitle className="text-sm font-semibold text-slate-900 dark:text-white">
                  Support & Communications
                </CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-500">
                Contact information shown in password resets and help dialogs.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5">
              <div className="space-y-1.5">
                <label htmlFor="support-email" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Support Contact Email
                </label>
                <Input
                  id="support-email"
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="support@yourcompany.com"
                  className="text-xs h-9"
                />
                <p className="text-[11px] text-slate-400">
                  Used in password reset modals, user invitations, and system notification footers.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Real-time Live Preview (5 cols on lg, sticky) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
          <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#131221] shadow-sm overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Live Brand Preview
                  </CardTitle>
                  <CardDescription className="text-[11px] text-slate-400">
                    Real-time rendering of your updates
                  </CardDescription>
                </div>

                {/* Preview Mode Switcher */}
                <div className="flex items-center p-0.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('app')}
                    className={`px-2.5 py-1 rounded font-medium transition-all cursor-pointer ${
                      previewTab === 'app'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Navigation
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('auth')}
                    className={`px-2.5 py-1 rounded font-medium transition-all cursor-pointer ${
                      previewTab === 'auth'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Login Screen
                  </button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-4 sm:p-5">
              {previewTab === 'app' ? (
                /* TAB 1: App Header & Sidebar Header Simulation */
                <div className="space-y-4">
                  {/* Expanded vs Collapsed Rail Toggle */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Sidebar header simulation</span>
                    <button
                      type="button"
                      onClick={() => setPreviewCollapsed(!previewCollapsed)}
                      className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
                    >
                      {previewCollapsed ? 'Show expanded' : 'Show collapsed rail'}
                    </button>
                  </div>

                  {/* Mock Window Container */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B0D13] p-3 shadow-inner overflow-hidden">
                    {/* Simulated Window Chrome & Browser Tab */}
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-800/80 mb-3">
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <div className="h-2 w-2 rounded-full bg-rose-400/80" />
                        <div className="h-2 w-2 rounded-full bg-amber-400/80" />
                        <div className="h-2 w-2 rounded-full bg-emerald-400/80" />
                      </div>

                      {/* Realistic Browser Tab Simulator */}
                      <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-t-md bg-white dark:bg-[#131221] border border-b-0 border-slate-200 dark:border-slate-700/80 shadow-2xs max-w-[210px] -mb-2">
                        {activeFavicon ? (
                          <img
                            src={activeFavicon}
                            alt="favicon"
                            className="h-3.5 w-3.5 object-contain shrink-0 rounded-[3px]"
                            onError={(e) => {
                              (e.currentTarget as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div
                            className="h-3.5 w-3.5 rounded-[3px] flex items-center justify-center text-[8px] font-bold text-white shrink-0"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {brandInitial}
                          </div>
                        )}
                        <span className="text-[10px] text-slate-700 dark:text-slate-200 font-medium truncate">
                          {appName} | Dashboard
                        </span>
                        <span className="text-[9px] text-slate-400">×</span>
                      </div>

                      <div className="w-6" />
                    </div>

                    {/* Mock Navigation Header */}
                    {!previewCollapsed ? (
                      <div className="flex items-center justify-between p-2.5 rounded-md bg-white dark:bg-[#131221] border border-slate-200 dark:border-slate-800 shadow-2xs">
                        <div className="flex items-center space-x-2.5 min-w-0">
                          {activeLogo ? (
                            <img
                              src={activeLogo}
                              alt={appName}
                              className="h-6 w-6 object-contain rounded shrink-0"
                            />
                          ) : (
                            <div
                              className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-white font-bold text-xs shadow-2xs"
                              style={{ backgroundColor: primaryColor }}
                            >
                              {brandInitial}
                            </div>
                          )}
                          <span className="font-bold text-xs tracking-tight text-slate-900 dark:text-white truncate">
                            {appName}
                          </span>
                        </div>
                        <PanelLeftClose className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      </div>
                    ) : (
                      /* Collapsed Rail Mock */
                      <div className="flex items-center justify-center p-2 rounded-md bg-white dark:bg-[#131221] border border-slate-200 dark:border-slate-800 shadow-2xs w-12 mx-auto">
                        {activeLogo ? (
                          <img
                            src={activeLogo}
                            alt={appName}
                            className="h-6 w-6 object-contain rounded"
                          />
                        ) : (
                          <div
                            className="flex h-6 w-6 items-center justify-center rounded text-white font-bold text-xs shadow-2xs"
                            style={{ backgroundColor: primaryColor }}
                          >
                            {brandInitial}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Mock Menu Items */}
                    <div className="mt-3 space-y-1.5 px-1">
                      <div
                        className="h-6 rounded px-2 flex items-center text-[11px] font-medium text-white shadow-2xs"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <span className="truncate">Dashboard</span>
                      </div>
                      <div className="h-6 rounded px-2 flex items-center text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100/60 dark:bg-slate-800/40">
                        <span className="truncate">Financials & Budgets</span>
                      </div>
                      <div className="h-6 rounded px-2 flex items-center text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="truncate">Accounting & Reports</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-md border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 p-2.5 text-[11px] text-slate-500 space-y-1">
                    <p className="flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Active Favicon:</span>
                      <span className="font-mono text-slate-500 truncate max-w-[150px]">
                        {selectedFaviconFile
                          ? 'Uploaded File'
                          : faviconUrl
                          ? 'Custom URL/Asset'
                          : activeLogo
                          ? 'Derived from Logo'
                          : 'Default SVG Favicon'}
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Active Logo Format:</span>
                      <span className="font-mono text-slate-500">
                        {activeLogo ? 'Custom Image Asset' : 'Dynamic Initial Emblem'}
                      </span>
                    </p>
                    <p className="flex items-center justify-between">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Brand Monogram:</span>
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                        [{brandInitial}]
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                /* TAB 2: Login Screen Simulation */
                <div className="space-y-3">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-[#0C0A18] text-white p-5 text-center shadow-inner relative overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-20 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at 50% 0%, ${primaryColor}, transparent 70%)`,
                      }}
                    />

                    <div className="relative space-y-3">
                      {/* Logo or Emblem */}
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-slate-900/90 border border-slate-700/80 shadow-md p-1.5">
                        {activeLogo ? (
                          <img
                            src={activeLogo}
                            alt={appName}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Building2
                            className="h-6 w-6"
                            style={{ color: accentColor }}
                          />
                        )}
                      </div>

                      {/* Brand Title & Tagline */}
                      <div className="space-y-0.5">
                        <h3 className="text-sm font-bold tracking-tight text-white">
                          {appName}
                        </h3>
                        <p className="text-[10px] text-slate-400 line-clamp-2 max-w-[240px] mx-auto">
                          {appDescription || 'Construction Accounting & Financial Lifecycle Management'}
                        </p>
                      </div>

                      {/* Mock Form Inputs */}
                      <div className="space-y-2 pt-2 max-w-[200px] mx-auto">
                        <div className="h-6 rounded bg-slate-800/80 border border-slate-700/60" />
                        <div className="h-6 rounded bg-slate-800/80 border border-slate-700/60" />
                        <div
                          className="h-6 rounded flex items-center justify-center text-[10px] font-semibold text-white shadow-xs"
                          style={{ backgroundColor: primaryColor }}
                        >
                          Sign In
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 text-center">
                    Preview of your brand on the public authentication portal.
                  </p>
                </div>
              )}
            </CardContent>

            <CardFooter className="pt-0 pb-4 px-4 sm:px-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
              <span className="flex items-center space-x-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                <span>Enterprise Brand Engine</span>
              </span>
              <span>Auto-revalidates</span>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
