import { NextResponse } from 'next/server';
import { rateLimit } from '@/lib/ratelimit';
import { validateAuth } from '@/lib/auth';

function getAdminSupabase() {
  const { createClient } = require('@supabase/supabase-js');
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const rl = rateLimit(`create-merchant:${ip}`, 5, 3600000); // Max 5 creates per hour per IP
    if (!rl.success) {
      return NextResponse.json({ error: 'Zu viele Anfragen. Bitte später erneut versuchen.' }, { status: 429 });
    }

    const { 
      name, 
      primaryColor, 
      packageType, 
      customPrice, 
      setupPrice,
      stampSymbol, 
      stampLogoUrl,
      useMainLogoAsStamp,
      walletLogoUrl,
      useWalletLogoAsStamp,
      stampLogoFill,
      logoUrl: logoBase64, 
      language, 
      stampGoal, 
      rewardText,
      address,
      contactName,
      contactPhone,
      contactEmail
    } = await req.json();

    const authValidation = await validateAuth(req);
    if (!authValidation.authorized) {
      return NextResponse.json({ error: authValidation.error }, { status: 401 });
    }

    if (!name || !primaryColor || !packageType) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // Generate URL-safe slug preserving German umlauts & French accents (e.g. Cafè -> cafe, Bäckerei -> baeckerei)
    let slug = name
      .toLowerCase()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    // Check if slug exists
    const { data: existing } = await adminSupabase.from('merchants_loyality').select('id').eq('slug', slug).maybeSingle();
    if (existing) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    // We completely bypass Supabase Storage and save the base64 string directly into the DB.
    let finalLogoUrl = null;
    if (logoBase64) {
      const matches = logoBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches) {
        finalLogoUrl = logoBase64;
      }
    }

    // Insert Merchant
    const finalWalletLogo = walletLogoUrl || null;
    const isUsingWalletLogoForStamp = useWalletLogoAsStamp !== undefined ? !!useWalletLogoAsStamp : !!useMainLogoAsStamp;
    const finalStampLogo = isUsingWalletLogoForStamp ? (finalWalletLogo || finalLogoUrl) : (stampLogoUrl || null);

    const insertPayload: any = {
      name: name,
      slug: slug,
      primary_color: primaryColor,
      stamp_symbol: stampSymbol || '⭐',
      logo_url: finalLogoUrl,
      stamp_logo_url: finalStampLogo,
      is_active: false,
      subscription_status: 'unpaid',
      package_type: packageType,
      language: language || 'de',
      custom_price: packageType === 'custom' && customPrice ? parseFloat(customPrice) : null,
      setup_price: setupPrice !== undefined && setupPrice !== null && setupPrice !== '' ? parseFloat(setupPrice) : 299,
      stamp_goal: stampGoal ? parseInt(stampGoal) : 9,
      reward_text: rewardText || null,
      address: address || null,
      push_settings: {
        contact_name: contactName || null,
        contact_phone: contactPhone || null,
        contact_email: contactEmail || null,
        setup_price: setupPrice !== undefined && setupPrice !== null && setupPrice !== '' ? parseFloat(setupPrice) : 299,
        wallet_logo_url: finalWalletLogo,
        stamp_logo_url: finalStampLogo,
        use_wallet_logo_as_stamp: isUsingWalletLogoForStamp,
        use_main_logo_as_stamp: isUsingWalletLogoForStamp,
        stamp_logo_fill: !!stampLogoFill,
      },
      contact_name: contactName || null,
      contact_phone: contactPhone || null,
      contact_email: contactEmail || null,
    };

    let { data: newMerchant, error: insertError } = await adminSupabase
      .from('merchants_loyality')
      .insert(insertPayload)
      .select('id')
      .single();

    // Graceful fallback if any new columns have not been created yet in SQL
    if (insertError && insertError.message && insertError.message.includes('column')) {
      delete insertPayload.contact_name;
      delete insertPayload.contact_phone;
      delete insertPayload.contact_email;
      delete insertPayload.setup_price;
      delete insertPayload.stamp_logo_url;
      const retry = await adminSupabase
        .from('merchants_loyality')
        .insert(insertPayload)
        .select('id')
        .single();
      newMerchant = retry.data;
      insertError = retry.error;
    }

    if (insertError) {
      console.error('Error creating merchant:', insertError);
      return NextResponse.json({ error: 'Failed to create merchant: ' + insertError.message }, { status: 500 });
    }

    const merchantId = newMerchant.id;

    // Create default admin staff member
    const defaultPin = Math.floor(1000 + Math.random() * 9000).toString();
    await adminSupabase.from('staff_loyality').insert({
      merchant_id: merchantId,
      name: 'Admin',
      pin: defaultPin
    });

    // Create billing record (empty stripe id so they can upgrade later, or admin can set to manual_invoice)
    await adminSupabase.from('merchant_billing').upsert(
      {
        merchant_id: merchantId,
      },
      { onConflict: 'merchant_id' }
    );

    return NextResponse.json({ 
      success: true, 
      merchant: {
        id: merchantId,
        name: name,
        slug: slug,
        pin: defaultPin
      }
    });
  } catch (error: any) {
    console.error('Create Merchant API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
