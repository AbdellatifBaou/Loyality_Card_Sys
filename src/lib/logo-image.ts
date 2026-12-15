import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

/**
 * Returns a high-quality 512x512 PNG image response for a merchant's logo.
 * Supports:
 * - Base64 data URIs (data:image/png, data:image/jpeg, etc.)
 * - Remote HTTP / HTTPS URLs
 * - Local static fallbacks from /public
 * Always returns status 200 with Content-Type: image/png (never 302 redirects)
 * so Google Wallet and Apple Wallet image crawlers can reliably cache it.
 */
export async function serveMerchantLogo(slug: string | null, type: 'wallet' | 'main' = 'wallet') {
  try {
    if (slug) {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
      const { data } = await supabase
        .from('merchants_loyality')
        .select('logo_url, push_settings')
        .eq('slug', slug.toLowerCase())
        .maybeSingle();

      const activeLogo = type === 'main'
        ? (data?.logo_url || data?.push_settings?.wallet_logo_url)
        : (data?.push_settings?.wallet_logo_url || data?.logo_url);

      if (activeLogo) {
        let inputBuffer: Buffer | null = null;
        if (activeLogo.startsWith('data:image/')) {
          const parts = activeLogo.split(',');
          const base64Data = parts[1] || '';
          if (base64Data) {
            inputBuffer = Buffer.from(base64Data, 'base64');
          }
        } else if (activeLogo.startsWith('http://') || activeLogo.startsWith('https://')) {
          const res = await fetch(activeLogo, { cache: 'no-store' });
          if (res.ok) {
            const arr = await res.arrayBuffer();
            inputBuffer = Buffer.from(arr);
          }
        }

        if (inputBuffer && inputBuffer.length > 0) {
          const image = sharp(inputBuffer);
          const meta = await image.metadata();

          // Detect background color from corner pixel so non-square logos seamlessly fill 512x512
          let background: { r: number; g: number; b: number; alpha: number } = { r: 0, g: 0, b: 0, alpha: 0 };
          try {
            const corner = await image.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).raw().toBuffer();
            if (meta.channels && meta.channels >= 3) {
              const isOpaque = !meta.hasAlpha || (meta.channels === 4 && corner[3] > 240);
              background = {
                r: corner[0],
                g: corner[1],
                b: corner[2],
                alpha: isOpaque ? 1 : 0
              };
            }
          } catch {}

          // Safe size inside circle: 360px ensures the entire logo and text comfortably sit inside Google Wallet's 256px radius circle
          const innerSize = 360;
          const inner = await sharp(inputBuffer)
            .resize({
              width: innerSize,
              height: innerSize,
              fit: 'inside',
            })
            .toBuffer();

          const innerMeta = await sharp(inner).metadata();
          const innerWidth = innerMeta.width || innerSize;
          const innerHeight = innerMeta.height || innerSize;

          const padLeft = Math.floor((512 - innerWidth) / 2);
          const padRight = 512 - innerWidth - padLeft;
          const padTop = Math.floor((512 - innerHeight) / 2);
          const padBottom = 512 - innerHeight - padTop;

          const pngBytes = await sharp(inner)
            .extend({
              top: padTop,
              bottom: padBottom,
              left: padLeft,
              right: padRight,
              background: background,
            })
            .png({ quality: 95, compressionLevel: 8 })
            .toBuffer();

          return new Response(new Uint8Array(pngBytes), {
            status: 200,
            headers: {
              'Content-Type': 'image/png',
              'Content-Length': pngBytes.length.toString(),
              'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
              'Pragma': 'no-cache',
              'Expires': '0',
            },
          });
        }
      }
    }
  } catch (err) {
    console.error('Error serving merchant logo:', err);
  }

  // Fallback default logo from public directory (Never 302 redirect!)
  const publicDir = path.join(/*turbopackIgnore: true*/ process.cwd(), 'public');
  const defaultPaths = [
    path.join(publicDir, 'Marketif_LOGO_Symbol.png'),
    path.join(publicDir, 'icon-512x512.png'),
    path.join(publicDir, 'Aroma_logo.png')
  ];

  for (const p of defaultPaths) {
    if (fs.existsSync(p)) {
      try {
        const fileBuf = fs.readFileSync(p);
        const pngBytes = await sharp(fileBuf)
          .resize({ width: 512, height: 512, fit: 'inside' })
          .png()
          .toBuffer();
        return new Response(new Uint8Array(pngBytes), {
          status: 200,
          headers: {
            'Content-Type': 'image/png',
            'Content-Length': pngBytes.length.toString(),
            'Cache-Control': 'no-cache, no-store, must-revalidate, max-age=0',
            'Pragma': 'no-cache',
            'Expires': '0',
          },
        });
      } catch {}
    }
  }

  return new Response(null, { status: 404 });
}
