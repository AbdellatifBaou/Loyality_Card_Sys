import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateAuth } from '@/lib/auth';
import { createLoyaltyClass, updateLoyaltyClass } from '@/lib/google-wallet';

function getAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(req: Request) {
  try {
    const { 
      merchantId, 
      name, 
      primaryColor, 
      logoUrl, 
      rewardText, 
      stampGoal, 
      stampSymbol,
      stampLogoUrl,
      useMainLogoAsStamp,
      walletLogoUrl,
      useWalletLogoAsStamp,
      language,
      address,
      contactName,
      contactPhone,
      contactEmail,
      packageType,
      customPrice,
      setupPrice
    } = await req.json();

    const authValidation = await validateAuth(req);
    if (!authValidation.authorized) {
      return NextResponse.json({ success: false, error: authValidation.error }, { status: 401 });
    }

    if (!merchantId) {
      return NextResponse.json({ success: false, error: 'Missing merchant ID' }, { status: 400 });
    }

    const adminSupabase = getAdminSupabase();

    // Fetch existing merchant data including current push_settings
    const { data: currentMerchant } = await adminSupabase
      .from('merchants_loyality')
      .select('*')
      .eq('id', merchantId)
      .maybeSingle();

    const currentPush = currentMerchant?.push_settings || {};
    const parsedCustomPrice = (packageType === 'custom' && customPrice !== undefined && customPrice !== null && customPrice !== '' && !isNaN(Number(customPrice)))
      ? parseFloat(customPrice)
      : (packageType === 'custom' ? 0 : null);

    const parsedSetupPrice = (setupPrice !== undefined && setupPrice !== null && setupPrice !== '' && !isNaN(Number(setupPrice)))
      ? parseFloat(setupPrice)
      : 0;

    const finalWalletLogo = walletLogoUrl !== undefined ? (walletLogoUrl || null) : (currentPush.wallet_logo_url || null);
    const isUsingWalletLogoForStamp = useWalletLogoAsStamp !== undefined
      ? !!useWalletLogoAsStamp
      : (useMainLogoAsStamp !== undefined ? !!useMainLogoAsStamp : (currentPush.use_wallet_logo_as_stamp ?? currentPush.use_main_logo_as_stamp ?? false));
    const finalStampLogo = isUsingWalletLogoForStamp
      ? (finalWalletLogo || logoUrl || currentMerchant?.logo_url)
      : (stampLogoUrl !== undefined ? stampLogoUrl : currentPush.stamp_logo_url);

    const prevMainLogo = currentMerchant?.logo_url || '';
    const prevWalletLogo = currentPush.wallet_logo_url || '';
    const logoChanged = (logoUrl || '') !== prevMainLogo || (finalWalletLogo || '') !== prevWalletLogo;
    const prevClassVersion = currentPush.class_version || 'v3';
    const newClassVersion = logoChanged ? `v_${Date.now().toString(36)}` : prevClassVersion;

    const updatedPush = {
      ...currentPush,
      updated_at: new Date().toISOString(),
      contact_name: contactName !== undefined ? contactName : (currentPush.contact_name || null),
      contact_phone: contactPhone !== undefined ? contactPhone : (currentPush.contact_phone || null),
      contact_email: contactEmail !== undefined ? contactEmail : (currentPush.contact_email || null),
      setup_price: parsedSetupPrice,
      custom_price: parsedCustomPrice,
      wallet_logo_url: finalWalletLogo,
      stamp_logo_url: finalStampLogo !== undefined ? finalStampLogo : (currentPush.stamp_logo_url || null),
      use_wallet_logo_as_stamp: isUsingWalletLogoForStamp,
      use_main_logo_as_stamp: isUsingWalletLogoForStamp,
      class_version: newClassVersion,
    };

    const updatePayload: any = {
      name,
      primary_color: primaryColor,
      logo_url: logoUrl,
      stamp_logo_url: finalStampLogo !== undefined ? finalStampLogo : (currentPush.stamp_logo_url || null),
      ...(stampSymbol !== undefined ? { stamp_symbol: stampSymbol } : {}),
      reward_text: rewardText,
      stamp_goal: stampGoal,
      language,
      address: address !== undefined ? address : null,
      push_settings: updatedPush,
      contact_name: contactName !== undefined ? contactName : null,
      contact_phone: contactPhone !== undefined ? contactPhone : null,
      contact_email: contactEmail !== undefined ? contactEmail : null,
      ...(packageType ? { package_type: packageType } : {}),
      custom_price: parsedCustomPrice,
      setup_price: parsedSetupPrice,
    };

    let { error } = await adminSupabase
      .from('merchants_loyality')
      .update(updatePayload)
      .eq('id', merchantId);

    // Graceful fallback if top-level columns don't exist in Supabase schema
    if (error && error.message && error.message.includes('column')) {
      delete updatePayload.contact_name;
      delete updatePayload.contact_phone;
      delete updatePayload.contact_email;
      delete updatePayload.setup_price;
      delete updatePayload.custom_price;
      delete updatePayload.stamp_logo_url;
      const retry = await adminSupabase
        .from('merchants_loyality')
        .update(updatePayload)
        .eq('id', merchantId);
      error = retry.error;
    }

    if (error) {
      console.error('Update merchant error:', error);
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Sync updated settings to Google Wallet class & notify Apple Wallet passes
    if (currentMerchant?.slug) {
      const fullMerchantData = {
        ...currentMerchant,
        ...updatePayload,
      };
      const lang = fullMerchantData.language || 'de';
      const otherLang = lang === 'de' ? 'fr' : 'de';

      // 1. Update Google Wallet Classes (create new classVersion if bumped, and patch existing ones)
      if (newClassVersion !== prevClassVersion) {
        try {
          await createLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${lang}_${newClassVersion}`, fullMerchantData);
        } catch (newClsErr) {
          console.warn('Failed to create new versioned Google Wallet class:', newClsErr);
        }
      }
      if (prevClassVersion && prevClassVersion !== 'v3' && prevClassVersion !== 'v2') {
        try {
          await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${lang}_${prevClassVersion}`, fullMerchantData);
        } catch (_) {}
      }
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${lang}_v3`, fullMerchantData);
      } catch (_) {}
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${otherLang}_v3`, fullMerchantData);
      } catch (_) {}
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${lang}_v2`, fullMerchantData);
      } catch (_) {}
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${otherLang}_v2`, fullMerchantData);
      } catch (_) {}
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${lang}`, fullMerchantData);
      } catch (walletErr) {
        console.error('Failed to sync to Google Wallet class (lang):', walletErr);
      }
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}_${otherLang}`, fullMerchantData);
      } catch (_) {}
      try {
        await updateLoyaltyClass(`marketif_loyalty_${currentMerchant.slug}`, fullMerchantData);
      } catch (_) {}

      // 2. Notify registered Apple Wallet devices
      try {
        const { notifyMerchantPassesUpdate } = await import('@/lib/apple-pass-registry');
        await notifyMerchantPassesUpdate(merchantId);
      } catch (appleErr) {
        console.warn('Apple Wallet notify update error:', appleErr);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update merchant catch error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
