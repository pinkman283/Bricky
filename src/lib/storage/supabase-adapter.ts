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

    const { data: publicUrlData } = supabase.storage.from(this.bucketName).getPublicUrl(data.path);

    return {
      filePath: data.path,
      url: publicUrlData.publicUrl,
      fileName,
      sizeBytes: fileBuffer.length,
      mimeType,
    };
  }

  async getFileUrl(filePath: string): Promise<string> {
    const supabase = this.getClient();
    const { data } = supabase.storage.from(this.bucketName).getPublicUrl(filePath);
    return data.publicUrl;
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
