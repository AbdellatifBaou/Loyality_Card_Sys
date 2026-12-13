import { Metadata } from 'next';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug).toLowerCase();

  const { data: merchant } = await supabase
    .from('merchants_loyality')
    .select('name, language, logo_url')
    .ilike('slug', slug)
    .maybeSingle();

  if (!merchant) {
    return {
      title: 'Scanner',
    };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://treue.marketif.de';
  const logoUrl = merchant.logo_url && merchant.logo_url.startsWith('data:image/')
    ? `${appUrl}/api/images/merchant/${encodeURIComponent(slug)}/logo.png`
    : `${appUrl}/icon-512x512.png`;

  const isFrench = merchant.language === 'fr';
  const shortName = merchant.name.length > 8 ? merchant.name.slice(0, 8).trim() : merchant.name;

  return {
    title: `${merchant.name} Scanner`,
    description: isFrench
      ? `Scanner de fidélité pour ${merchant.name}`
      : `Treuekarten-Scanner für ${merchant.name}`,
    manifest: `/api/manifest/scanner/${encodeURIComponent(slug)}`,
    appleWebApp: {
      capable: true,
      title: `${shortName} Scan`,
      statusBarStyle: 'black-translucent',
    },
    icons: {
      icon: logoUrl,
      apple: logoUrl,
    },
  };
}

export default function ScannerSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
