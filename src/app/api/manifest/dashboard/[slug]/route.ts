import { NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug: rawSlug } = await context.params;
  const slug = decodeURIComponent(rawSlug).toLowerCase();

  let merchantName = 'Marketif';
  let themeColor = '#050505';
  let isFr = false;
  let hasCustomLogo = false;

  try {
    const adminSupabase = getAdminSupabase();
    const { data } = await adminSupabase
      .from('merchants_loyality')
      .select('name, primary_color, language, logo_url')
      .ilike('slug', slug)
      .maybeSingle();

    if (data) {
      merchantName = data.name || merchantName;
      themeColor = data.primary_color || '#050505';
      isFr = data.language === 'fr';
      hasCustomLogo = !!data.logo_url;
    }
  } catch {}

  const shortName = merchantName.length > 8 ? merchantName.slice(0, 8).trim() : merchantName;
  const icons = hasCustomLogo
    ? [
        {
          src: `/api/images/merchant/${encodeURIComponent(slug)}/logo.png`,
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ]
    : [
        {
          src: '/icon-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/icon-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ];

  const manifest = {
    id: `/dashboard/${encodeURIComponent(slug)}`,
    name: `${merchantName} Dashboard`,
    short_name: `${shortName} Dash`,
    description: isFr
      ? `Gestion et statistiques pour ${merchantName}`
      : `Verwaltung & Statistiken für ${merchantName}`,
    start_url: `/dashboard/${encodeURIComponent(slug)}`,
    scope: `/dashboard/${encodeURIComponent(slug)}`,
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#050505',
    theme_color: themeColor,
    prefer_related_applications: false,
    icons,
  };

  return new NextResponse(JSON.stringify(manifest), {
    status: 200,
    headers: {
      'Content-Type': 'application/manifest+json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
