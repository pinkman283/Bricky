import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import path from 'path';
import type { IStorageAdapter, StorageResult, StorageHealth } from './types';

export class SupabaseStorageAdapter implements IStorageAdapter {
  private bucketName = 'bricky-documents';

  private getClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
    const serviceRoleKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      '';
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Supabase Storage credentials are not configured');
    }
    return createClient(supabaseUrl, serviceRoleKey);
  }

  async uploadFile(
    fileBuffer: Buffer | Uint8Array,
    fileName: string,
    mimeType: string,
    folder: string = 'general'
  ): Promise<StorageResult> {
    const supabase = this.getClient();
    const ext = path.extname(fileName) || '';
    const base = path.basename(fileName, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    const uniqueId = crypto.randomUUID();
    const filePath = `${folder}/${base}_${uniqueId.slice(0, 8)}${ext}`;

    const { data, error } = await supabase.storage.from(this.bucketName).upload(filePath, fileBuffer, {
      contentType: mimeType,
      upsert: true,
    });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    // Public URLs strictly for branding assets (logos, favicons) so login page and tabs can display them
    const isPublic = folder === 'branding';
    let fileUrl = '';

    if (isPublic) {
      const { data: publicUrlData } = supabase.storage.from(this.bucketName).getPublicUrl(data.path);
      fileUrl = publicUrlData.publicUrl;
    } else {
      // For confidential documents (receipts, invoices, vouchers), generate secure 1-hour signed URL
      const { data: signedData } = await supabase.storage
        .from(this.bucketName)
        .createSignedUrl(data.path, 3600);
      fileUrl = signedData?.signedUrl || `/api/storage?path=${encodeURIComponent(data.path)}`;
    }

    return {
      filePath: data.path,
      url: fileUrl,
      fileName,
      sizeBytes: fileBuffer.length,
      mimeType,
    };
  }

  async getFileUrl(filePath: string): Promise<string> {
    const supabase = this.getClient();
    const isPublic = filePath.startsWith('branding/') || filePath.startsWith('branding\\');
    if (isPublic) {
      const { data } = supabase.storage.from(this.bucketName).getPublicUrl(filePath);
      return data.publicUrl;
    }
    const { data } = await supabase.storage.from(this.bucketName).createSignedUrl(filePath, 3600);
    return data?.signedUrl || `/api/storage?path=${encodeURIComponent(filePath)}`;
  }

  async downloadFile(filePath: string): Promise<{ data: Buffer; contentType?: string } | null> {
    try {
      const supabase = this.getClient();
      const { data, error } = await supabase.storage.from(this.bucketName).download(filePath);
      if (error || !data) return null;
      const arrayBuffer = await data.arrayBuffer();
      return {
        data: Buffer.from(arrayBuffer),
        contentType: data.type,
      };
    } catch {
      return null;
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    const supabase = this.getClient();
    await supabase.storage.from(this.bucketName).remove([filePath]);
  }

  async getHealth(): Promise<StorageHealth> {
    try {
      const supabase = this.getClient();
      const { data, error } = await supabase.storage.getBucket(this.bucketName);
      if (error) {
        return {
          mode: 'supabase',
          status: 'degraded',
          bucketOrDir: this.bucketName,
          details: `Bucket warning: ${error.message}`,
        };
      }
      return {
        mode: 'supabase',
        status: 'healthy',
        bucketOrDir: this.bucketName,
        details: `Connected to Supabase Storage bucket '${data?.name || this.bucketName}'`,
      };
    } catch (err: unknown) {
      return {
        mode: 'supabase',
        status: 'unconfigured',
        bucketOrDir: this.bucketName,
        details: err instanceof Error ? err.message : String(err),
      };
    }
  }
}
