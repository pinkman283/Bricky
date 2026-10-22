import type { IStorageAdapter, StorageHealth, StorageResult } from './types';
import { LocalStorageAdapter } from './local-adapter';
import { SupabaseStorageAdapter } from './supabase-adapter';

export class StorageService {
  private static localAdapter = new LocalStorageAdapter();
  private static supabaseAdapter = new SupabaseStorageAdapter();

  public static getAdapter(): IStorageAdapter {
    const mode = process.env.STORAGE_MODE || (process.env.APP_DATABASE_MODE === 'supabase' ? 'supabase' : 'local');
    if (mode === 'supabase') {
      return this.supabaseAdapter;
    }
    return this.localAdapter;
  }

  public static async upload(
    fileBuffer: Buffer | Uint8Array,
    fileName: string,
    mimeType: string,
    folder: string = 'documents'
  ): Promise<StorageResult> {
    return this.getAdapter().uploadFile(fileBuffer, fileName, mimeType, folder);
  }

  public static async getUrl(filePath: string): Promise<string> {
    return this.getAdapter().getFileUrl(filePath);
  }

  public static async delete(filePath: string): Promise<void> {
    return this.getAdapter().deleteFile(filePath);
  }

  public static async getHealth(): Promise<StorageHealth> {
    return this.getAdapter().getHealth();
  }
}

export * from './types';
