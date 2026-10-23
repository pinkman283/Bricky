import { NextResponse } from 'next/server';
import { BrandingRepository } from '@/lib/db/repositories/branding-repository';
import path from 'path';
import fs from 'fs/promises';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const branding = await BrandingRepository.getSettings();
    const faviconUrl = branding?.faviconUrl || branding?.logoUrl;

    if (faviconUrl) {
      if (faviconUrl.startsWith('/api/storage')) {
        const urlObj = new URL(faviconUrl, 'http://localhost');
        const filePath = urlObj.searchParams.get('path');
        if (filePath) {
          const safePath = path.normalize(filePath).replace(/^(\.\.(\/|\\|$))+/, '');
          const baseDir = path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_STORAGE_DIR || './uploads');
          const fullPath = path.join(/*turbopackIgnore: true*/ baseDir, safePath);
          try {
            const buffer = await fs.readFile(fullPath);
            const ext = path.extname(fullPath).toLowerCase();
            let contentType = 'image/x-icon';
            if (ext === '.jpg' || ext === '.jpeg' || ext === '.jfif') contentType = 'image/jpeg';
            else if (ext === '.png') contentType = 'image/png';
            else if (ext === '.webp') contentType = 'image/webp';
            else if (ext === '.svg') contentType = 'image/svg+xml';
            else if (ext === '.gif') contentType = 'image/gif';

            return new NextResponse(buffer, {
              headers: {
                'Content-Type': contentType,
                'Cache-Control': 'no-cache, must-revalidate',
              },
            });
          } catch (_) {}
        }
      } else if (faviconUrl.startsWith('http://') || faviconUrl.startsWith('https://')) {
        return NextResponse.redirect(faviconUrl, 307);
      }
    }

    // Default fallback: serve public/favicon.svg
    const defaultSvgPath = path.resolve(/*turbopackIgnore: true*/ process.cwd(), 'public/favicon.svg');
    const defaultBuffer = await fs.readFile(defaultSvgPath);
    return new NextResponse(defaultBuffer, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'no-cache, must-revalidate',
      },
    });
  } catch (_) {
    return new NextResponse(null, { status: 404 });
  }
}
