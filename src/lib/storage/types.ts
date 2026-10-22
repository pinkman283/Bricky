export interface StorageResult {
  filePath: string;
  url: string;
  fileName: string;
  sizeBytes: number;
  mimeType: string;
}

export interface StorageHealth {
  mode: 'local' | 'supabase';
  status: 'healthy' | 'degraded' | 'unconfigured';
  bucketOrDir: string;
  details?: string;
}

export interface IStorageAdapter {
  uploadFile(
    fileBuffer: Buffer | Uint8Array,
    fileName: string,
    mimeType: string,
    folder?: string
  ): Promise<StorageResult>;
  getFileUrl(filePath: string): Promise<string>;
  deleteFile(filePath: string): Promise<void>;
  getHealth(): Promise<StorageHealth>;
}
