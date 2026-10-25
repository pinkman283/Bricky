import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth/auth-service';
import { StorageService } from '@/lib/storage';
import path from 'path';
import fs from 'fs/promises';

// Allowed MIME types for construction receipts and documents
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get('path');

    if (!filePath) {
      return NextResponse.json({ error: 'Missing file path' }, { status: 400 });
    }

    // Clean and normalize the path
    const normalizedPath = filePath.replace(/^(\.\.(\/|\\|$))+/, '').replace(/\\/g, '/').replace(/^\/+/, '');
    const isPublicAsset = normalizedPath.startsWith('branding/') || normalizedPath.startsWith('branding');

    if (!isPublicAsset) {
      const user = await AuthService.getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    const mode = process.env.STORAGE_MODE || (process.env.APP_DATABASE_MODE === 'supabase' ? 'supabase' : 'local');

    // Handle Supabase Cloud Storage
    if (mode === 'supabase') {
      const adapter = StorageService.getAdapter() as any;
      if (adapter && typeof adapter.downloadFile === 'function') {
        const fileObj = await adapter.downloadFile(normalizedPath);
        if (fileObj?.data) {
          const ext = path.extname(normalizedPath).toLowerCase();
          let contentType = fileObj.contentType || 'application/octet-stream';
          if (ext === '.pdf') contentType = 'application/pdf';
          else if (ext === '.jpg' || ext === '.jpeg' || ext === '.jfif') contentType = 'image/jpeg';
          else if (ext === '.png') contentType = 'image/png';
          else if (ext === '.webp') contentType = 'image/webp';
          else if (ext === '.svg') contentType = 'image/svg+xml';
          else if (ext === '.ico') contentType = 'image/x-icon';

          return new NextResponse(fileObj.data, {
            headers: {
              'Content-Type': contentType,
              'Content-Disposition': `inline; filename="${path.basename(normalizedPath)}"`,
              'Cache-Control': isPublicAsset ? 'public, max-age=86400, stale-while-revalidate=604800' : 'private, max-age=3600',
              'X-Content-Type-Options': 'nosniff',
            },
          });
        }
      }

      // Fallback: redirect to public/signed Supabase URL
      const redirectUrl = await StorageService.getUrl(normalizedPath);
      return NextResponse.redirect(redirectUrl, 307);
    }

    // Handle Local Disk Storage
    const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_STORAGE_DIR || './uploads');
    const fullPath = path.resolve(baseDir, normalizedPath);

    // Strictly ensure path does not escape storage directory
    if (!fullPath.startsWith(baseDir)) {
      return NextResponse.json({ error: 'Invalid file path' }, { status: 403 });
    }

    try {
      const fileBuffer = await fs.readFile(fullPath);
      const ext = path.extname(fullPath).toLowerCase();
      let contentType = 'application/octet-stream';

      if (ext === '.pdf') contentType = 'application/pdf';
      else if (ext === '.jpg' || ext === '.jpeg' || ext === '.jfif') contentType = 'image/jpeg';
      else if (ext === '.png') contentType = 'image/png';
      else if (ext === '.webp') contentType = 'image/webp';
      else if (ext === '.svg') contentType = 'image/svg+xml';
      else if (ext === '.ico') contentType = 'image/x-icon';
      else if (ext === '.gif') contentType = 'image/gif';
      else if (ext === '.avif') contentType = 'image/avif';

      const cacheControl = isPublicAsset
        ? 'public, max-age=86400, stale-while-revalidate=604800'
        : 'private, max-age=3600';

      return new NextResponse(fileBuffer, {
        headers: {
          'Content-Type': contentType,
          'Content-Disposition': `inline; filename="${path.basename(fullPath)}"`,
          'Cache-Control': cacheControl,
          'X-Content-Type-Options': 'nosniff',
        },
      });
    } catch {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Storage retrieval failed' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await AuthService.requireAuth();

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const folder = (formData.get('folder') as string) || 'receipts';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: `File type '${file.type}' is not permitted. Only PDF, JPG, PNG, and WebP are allowed.` },
        { status: 400 }
      );
    }

    // Limit to 15MB
    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds 15MB maximum size limit' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await StorageService.upload(buffer, file.name, file.type, folder);

    return NextResponse.json({ success: true, ...result });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed' },
      { status: 500 }
    );
  }
}
