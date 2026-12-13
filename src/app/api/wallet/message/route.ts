import { NextResponse } from 'next/server';
import { sendClassMessage } from '@/lib/google-wallet';
import { getAdminSupabase } from '@/lib/supabase';
import { notifyApplePassUpdate } from '@/lib/apple-pass-registry';

export async function POST(req: Request) {
  try {
    const { slug, header, body } = await req.json();

    if (!slug || !header || !body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const cleanSlug = decodeURIComponent(slug).toLowerCase();
    const adminSupabase = getAdminSupabase();

    // 1. Fetch merchant first so we know exact slug, language, and class_version
    const { data: merchantData, error: mError } = await adminSupabase
      .from('merchants_loyality')
      .select('id, slug, language, push_settings')
      .ilike('slug', cleanSlug)
      .maybeSingle();

    if (mError || !merchantData) {
      return NextResponse.json({ error: 'Händler nicht gefunden' }, { status: 404 });
    }

    // 2. Google Wallet (Class message across active + historical + legacy classIds)
    const lang = merchantData.language || 'de';
    const classVer = merchantData.push_settings?.class_version || 'v3';
    const classHistory: string[] = Array.isArray(merchantData.push_settings?.class_version_history)
      ? merchantData.push_settings.class_version_history
      : [];
    const baseClassId = `marketif_loyalty_${merchantData.slug}`;
    const candidateClassIds = Array.from(new Set([
      `${baseClassId}_${lang}_${classVer}`,
      ...classHistory.flatMap(v => [
        `${baseClassId}_${lang}_${v}`,
        `${baseClassId}_de_${v}`,
        `${baseClassId}_fr_${v}`,
        `${baseClassId}_en_${v}`,
      ]),
      `${baseClassId}_de_v3`,
      `${baseClassId}_fr_v3`,
      `${baseClassId}_en_v3`,
      `${baseClassId}_de_v2`,
      `${baseClassId}_fr_v2`,
      `${baseClassId}_en_v2`,
      `${baseClassId}_de`,
      `${baseClassId}_fr`,
      `${baseClassId}_en`,
      baseClassId,
    ]));

    let googleSentCount = 0;
    const googleErrors: string[] = [];
    const results = await Promise.allSettled(
      candidateClassIds.map(async (cid) => {
        await sendClassMessage(cid, header, body);
        return cid;
      })
    );

    for (let i = 0; i < results.length; i++) {
      const res = results[i];
      if (res.status === 'fulfilled') {
        googleSentCount++;
      } else {
        const status = res.reason?.response?.status || res.reason?.code;
        if (status !== 404) {
          const msg = res.reason?.response?.data?.error?.message || res.reason?.message || String(res.reason);
          googleErrors.push(`${candidateClassIds[i]}: ${msg}`);
        }
      }
    }

    if (googleErrors.length > 0) {
      console.warn('[Broadcast Message] Google Wallet non-404 errors:', googleErrors);
    }
    console.log(`[Broadcast Message] Google Wallet class messages sent: ${googleSentCount}/${candidateClassIds.length}`);

    // 3. Log marketing message in database
    const { error: insertError } = await adminSupabase.from('messages_loyality').insert({
      merchant_id: merchantData.id,
      header,
      body
    });

    if (insertError) {
      console.error('[Broadcast Message] Insert error:', insertError.message);
    }

    // 4. Trigger Apple Pass update for all registered customers of this merchant
    try {
      const { data: customers } = await adminSupabase
        .from('customers_loyality')
        .select('id, wallet_object_id')
        .eq('merchant_id', merchantData.id);

      if (customers && customers.length > 0) {
        const serials = new Set<string>();
        for (const c of customers) {
          if (c.wallet_object_id) serials.add(c.wallet_object_id);
          if (c.id) serials.add(c.id);
        }

        console.log(`[Broadcast Message] Triggering Apple Pass push for ${serials.size} serial(s)...`);
        await Promise.allSettled(Array.from(serials).map(serial => notifyApplePassUpdate(serial)));
      }
    } catch (aErr: any) {
      console.warn('[Broadcast Message] Apple Wallet notification skipped:', aErr?.message || aErr);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
