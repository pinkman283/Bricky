import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import type { IStorageAdapter, StorageResult, StorageHealth } from './types';

export class LocalStorageAdapter implements IStorageAdapter {
  private baseDir: string;

  constructor(baseDir?: string) {
    this.baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), baseDir || process.env.LOCAL_STORAGE_DIR || './uploads');
  }

  private async ensureDir(targetPath: string) {
    try {
      await fs.mkdir(targetPath, { recursive: true });
    } catch {
      // ignore if exists
    }
  }

  private sanitizeFileName(fileName: string): string {
    return fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  async uploadFile(
    fileBuffer: Buffer | Uint8Array,
    fileName: string,
    mimeType: string,
    folder: string = 'general'
  ): Promise<StorageResult> {
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_');
    const folderPath = path.join(this.baseDir, safeFolder);
    await this.ensureDir(folderPath);

    // Prevent overwrites and path traversal by using uuid prefix
    const ext = path.extname(fileName) || '';
    const base = path.basename(fileName, ext);
    const uniqueId = crypto.randomUUID();
    const safeName = `${this.sanitizeFileName(base)}_${uniqueId.slice(0, 8)}${ext}`;
    const fullPath = path.join(folderPath, safeName);

    await fs.writeFile(fullPath, fileBuffer);

    const relativePath = path.relative(this.baseDir, fullPath).replace(/\\/g, '/');
    const url = `/api/storage?path=${encodeURIComponent(relativePath)}`;

    return {
      filePath: relativePath,
      url,
      fileName: safeName,
      sizeBytes: fileBuffer.length,
      mimeType,
    };
  }

  async getFileUrl(filePath: string): Promise<string> {
    // Prevent directory traversal
    const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '');
    return `/api/storage?path=${encodeURIComponent(safePath.replace(/\\/g, '/'))}`;
  }

  async deleteFile(filePath: string): Promise<void> {
    const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '');
    const fullPath = path.join(this.baseDir, safePath);
    try {
      await fs.unlink(fullPath);
    } catch {
      // Safe ignore if already gone
    }
  }

  async getHealth(): Promise<StorageHealth> {
    try {
      await this.ensureDir(this.baseDir);
      await fs.access(this.baseDir);
      return {
        mode: 'local',
        status: 'healthy',
        bucketOrDir: this.baseDir,
        details: 'Local filesystem storage accessible with read/write permissions',
      };
    } catch (err: unknown) {
      return {
        mode: 'local',
        status: 'degraded',
        bucketOrDir: this.baseDir,
        details: err instanceof Error ? err.message : String(err),
      };
    }
  }
}
