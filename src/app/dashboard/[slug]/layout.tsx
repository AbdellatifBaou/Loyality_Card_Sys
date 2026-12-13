import { Metadata, ResolvingMetadata } from 'next';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug).toLowerCase();

  const { data: merchant } = await supabase
    .from('merchants_loyality')
    .select('name, language, logo_url')
    .eq('slug', slug)
    .single();

  if (!merchant) {
    return {
      title: 'Händler nicht gefunden',
    };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://treue.marketif.de';
  const logoUrl = merchant.logo_url && merchant.logo_url.startsWith('data:image/')
    ? `${appUrl}/api/images/merchant/${slug}/logo.png`
    : `${appUrl}/icon-512x512.png`;
  
  const isFrench = merchant.language === 'fr';
  const title = isFrench 
    ? `Tableau de bord - ${merchant.name}`
    : `Dashboard von ${merchant.name}`;

  const description = isFrench
    ? `Gestion et statistiques pour ${merchant.name}`
    : `Verwaltung & Statistiken für ${merchant.name}`;

  return {
    title,
    description,
    manifest: `/api/manifest/dashboard/${encodeURIComponent(slug)}`,
    appleWebApp: {
      capable: true,
      title: `${merchant.name.length > 8 ? merchant.name.slice(0, 8).trim() : merchant.name} Dash`,
      statusBarStyle: 'black-translucent',
    },
    icons: {
      icon: logoUrl,
      apple: logoUrl,
    },
    openGraph: {
      title,
      description,
      url: `${appUrl}/dashboard/${slug}`,
      siteName: 'Marketif Loyalty',
      images: [
        {
          url: logoUrl,
          alt: isFrench ? `Logo de ${merchant.name}` : `Logo von ${merchant.name}`,
        }
      ],
      locale: isFrench ? 'fr_FR' : 'de_DE',
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: [logoUrl],
    },
  };
}

export default function DashboardSlugLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
