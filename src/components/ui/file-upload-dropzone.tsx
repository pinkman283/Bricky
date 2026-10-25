'use client';

import React, { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, X, FileText, Loader2 } from 'lucide-react';

export interface FileUploadDropzoneProps {
  name?: string;
  folder?: string;
  defaultValue?: string;
  onChange?: (url: string | null) => void;
  label?: string;
  maxSizeMb?: number;
}

export function FileUploadDropzone({
  name = 'receiptUrl',
  folder = 'receipts',
  defaultValue = '',
  onChange,
  label = 'Attach Receipt / Voucher (Optional)',
  maxSizeMb = 15,
}: FileUploadDropzoneProps) {
  const [fileUrl, setFileUrl] = useState<string>(defaultValue);
  const [fileName, setFileName] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Only JPG, PNG, WebP images and PDF documents are allowed.');
      return;
    }

    // Validate size
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File size cannot exceed ${maxSizeMb}MB.`);
      return;
    }

    setIsUploading(true);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/storage', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload file');
      }

      const uploadedUrl = data.url || data.key;
      setFileUrl(uploadedUrl);
      if (onChange) onChange(uploadedUrl);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setFileUrl('');
      setFileName('');
      if (onChange) onChange(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    setFileUrl('');
    setFileName('');
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (onChange) onChange(null);
  };

  return (
    <div className="space-y-1.5">
      {/* Hidden input to pass fileUrl with server form action */}
      <input type="hidden" name={name} value={fileUrl} />

      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>

      {fileUrl ? (
        <div className="flex items-center justify-between rounded-md border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-950/20 px-3 py-2 text-xs">
          <div className="flex items-center space-x-2 truncate">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="truncate font-medium text-emerald-900 dark:text-emerald-200">
              {fileName || 'Receipt attached'}
            </span>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="ml-2 rounded p-1 text-slate-400 hover:text-rose-500 transition-colors"
            title="Remove attachment"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`flex flex-col items-center justify-center rounded-md border-2 border-dashed px-3 py-3 text-center cursor-pointer transition-colors ${
            isDragOver
              ? 'border-[#7047EB] bg-[#F5F3FF] dark:bg-[#1C1838]'
              : 'border-[#EDE9FE] dark:border-[#262442] bg-slate-50/50 dark:bg-[#0F0E1E] hover:border-[#7047EB]/50 hover:bg-[#F5F3FF]/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFile(e.target.files[0]);
              }
            }}
          />

          {isUploading ? (
            <div className="flex items-center space-x-2 text-xs text-[#7047EB] dark:text-purple-300 font-medium">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Uploading attachment...</span>
            </div>
          ) : (
            <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
              <UploadCloud className="h-4 w-4 text-[#7047EB]" />
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                Click or drag receipt
              </span>
              <span className="text-[10px] text-slate-400">(PDF, JPG, PNG up to {maxSizeMb}MB)</span>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-1.5 text-[11px] text-rose-500 font-medium">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
