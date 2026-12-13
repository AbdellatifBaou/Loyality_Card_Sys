'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, Printer, Download, Smartphone, Award, 
  Store, CheckCircle2, ChevronRight, Layers, Palette, Hash
} from 'lucide-react';

interface TableStandModalProps {
  merchant: any;
  onClose: () => void;
  lang?: 'de' | 'fr';
}

export default function TableStandModal({ merchant, onClose, lang: defaultLang = 'de' }: TableStandModalProps) {
  const [lang, setLang] = useState<'de' | 'fr'>(merchant?.language === 'fr' ? 'fr' : (defaultLang === 'fr' ? 'fr' : 'de'));

  useEffect(() => {
    setLang(merchant?.language === 'fr' ? 'fr' : (defaultLang === 'fr' ? 'fr' : 'de'));
  }, [merchant?.language, defaultLang]);
  
  // Customization state
  const [format, setFormat] = useState<'a6' | 'a5' | 'tent'>('tent'); // tent = A4 folded into 2-sided table tent
  const [theme, setTheme] = useState<'white' | 'dark'>('white');
  const [showTableNumber, setShowTableNumber] = useState<boolean>(false);
  const [tableNumber, setTableNumber] = useState<string>('1');
  const [customHeadline, setCustomHeadline] = useState<string>('');
  const [customSubheadline, setCustomSubheadline] = useState<string>('');

  const primaryColor = merchant?.primary_color || '#D4AF37';
  const slug = merchant?.slug || '';
  const joinUrl = `https://treue.marketif.de/join/${slug}`;
  const qrUrl = `/api/qr-code?text=${encodeURIComponent(joinUrl)}`;

  const welcomeBonus = merchant?.push_settings?.welcome_bonus || 0;
  const stampGoal = merchant?.stamp_goal || 9;
  const rewardDesc = merchant?.reward_text || merchant?.reward_description || (lang === 'fr' ? 'Une belle surprise offerte !' : 'Eine tolle Überraschung!');

  const defaultHeadlineDe = 'Jetzt Treuekarte sichern!';
  const defaultHeadlineFr = 'Rejoignez notre Club Fidélité !';

  const defaultSubheadlineDe = 'Sammle bei jedem Besuch Stempel und erhalte exklusive Prämien.';
  const defaultSubheadlineFr = 'Cumulez des tampons à chaque visite et profitez de récompenses exclusives.';

  const headline = customHeadline || (lang === 'fr' ? defaultHeadlineFr : defaultHeadlineDe);
  const subheadline = customSubheadline || (lang === 'fr' ? defaultSubheadlineFr : defaultSubheadlineDe);

  const handlePrint = () => {
    window.print();
  };

  // Card Content Component to render on one or both sides (for tent fold)
  const TableStandCard = ({ isBackSide = false }: { isBackSide?: boolean }) => {
    const isDark = theme === 'dark';

    const bgClass = isDark
      ? 'bg-[#0d0d0f] text-white border-white/15'
      : 'bg-white text-gray-900 border-gray-200 shadow-sm';

    const innerCardBg = isDark
      ? 'bg-white/[0.04] border-white/10'
      : 'bg-gray-50/90 border-gray-200/80';

    return (
      <div 
        className={`w-full h-full flex flex-col justify-between rounded-2xl border ${bgClass} relative overflow-hidden transition-all print:rounded-xl`}
      >
        {/* Top Brand Accent Strip */}
        <div className="h-2 w-full shrink-0" style={{ backgroundColor: primaryColor }} />

        <div className="flex-1 flex flex-col justify-between p-6 sm:p-7">
          {/* Top Header: Merchant Logo / Name & Optional Table Number */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                {merchant?.logo_url ? (
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center p-1.5 border shrink-0 ${isDark ? 'bg-white/10 border-white/15' : 'bg-gray-50 border-gray-200'}`}>
                    <img 
                      src={merchant.logo_url} 
                      alt={merchant.name} 
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div 
                    className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-lg text-black shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Store size={20} />
                  </div>
                )}
                <div>
                  <h3 className="font-black text-lg sm:text-xl tracking-tight leading-tight">
                    {merchant?.name}
                  </h3>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-55 mt-0.5">
                    {lang === 'fr' ? 'Programme de Fidélité' : 'Offizielle Treuekarte'}
                  </p>
                </div>
              </div>

              {showTableNumber && tableNumber && (
                <div 
                  className="px-3 py-1 rounded-full border text-xs font-black tracking-wide flex items-center gap-1 shrink-0"
                  style={{ 
                    backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : `${primaryColor}15`,
                    borderColor: `${primaryColor}66`,
                    color: isDark ? primaryColor : '#111827'
                  }}
                >
                  <Hash size={12} style={{ color: primaryColor }} />
                  <span>{lang === 'fr' ? `Table ${tableNumber}` : `Tisch ${tableNumber}`}</span>
                </div>
              )}
            </div>

            {/* Headline & Subtitle */}
            <div className="text-center my-2.5">
              <h2 
                className="text-xl sm:text-[24px] font-black leading-tight tracking-tight mb-1.5"
                style={{ color: isDark ? '#ffffff' : '#0f172a' }}
              >
                {headline}
              </h2>
              <p className="text-xs sm:text-[13px] font-medium opacity-70 max-w-xs mx-auto leading-relaxed">
                {subheadline}
              </p>
            </div>
          </div>

          {/* Center: Modern Framed High-Res QR Code */}
          <div className="flex flex-col items-center justify-center my-3">
            <div 
              className="relative p-3.5 rounded-3xl bg-white border-2"
              style={{ borderColor: isDark ? 'rgba(255,255,255,0.18)' : `${primaryColor}55` }}
            >
              <img 
                src={qrUrl} 
                alt={lang === 'fr' ? 'QR Code Carte de Fidélité' : 'Treuekarte QR Code'} 
                className="w-40 h-40 sm:w-44 sm:h-44 object-contain"
              />
              <div 
                className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] text-black whitespace-nowrap"
                style={{ backgroundColor: primaryColor }}
              >
                {lang === 'fr' ? 'SCANNER' : 'SCANNEN'}
              </div>
            </div>
            <p className="text-[11px] font-semibold mt-4 tracking-wide flex items-center gap-1.5 opacity-75">
              <Smartphone size={13} style={{ color: primaryColor }} />
              <span>{lang === 'fr' ? 'Scannez simplement avec votre appareil photo' : 'Einfach mit der Smartphone-Kamera scannen'}</span>
            </p>
          </div>

          {/* Highlights: Reward Goal & Welcome Bonus */}
          <div className="space-y-2 mb-2.5">
            {welcomeBonus > 0 && (
              <div 
                className="px-3.5 py-2 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold"
                style={{ 
                  backgroundColor: isDark ? `${primaryColor}1F` : `${primaryColor}18`, 
                  color: isDark ? primaryColor : '#111827',
                  border: `1px solid ${primaryColor}44`
                }}
              >
                <span>
                  {lang === 'fr' 
                    ? `Cadeau de bienvenue : +${welcomeBonus} tampon(s) offert(s) !` 
                    : `Willkommens-Geschenk: +${welcomeBonus} Stempel gratis zum Start!`}
                </span>
              </div>
            )}

            <div className={`p-3 rounded-2xl border ${innerCardBg} flex items-center justify-between gap-3 text-xs`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-black shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Award size={17} />
                </div>
                <div className="min-w-0">
                  <p className="font-extrabold leading-tight truncate">
                    {lang === 'fr' ? `${stampGoal} Tampons = Récompense` : `${stampGoal} Stempel = Prämie`}
                  </p>
                  <p className="text-[11px] opacity-65 truncate max-w-[190px] sm:max-w-[230px]">
                    {rewardDesc}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className={`text-[10px] uppercase font-extrabold px-2.5 py-1 rounded-full ${isDark ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700'}`}>
                  {lang === 'fr' ? '100% Gratuit' : '100% Gratis'}
                </span>
              </div>
            </div>
          </div>

          {/* 3-Step Guide & Wallet Compatibility Footer */}
          <div className={`pt-3 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-semibold mb-3">
              <div className="flex flex-col items-center gap-1">
                <span 
                  className="w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] text-black"
                  style={{ backgroundColor: primaryColor }}
                >1</span>
                <span className="opacity-80">{lang === 'fr' ? 'Scannez le QR' : 'QR scannen'}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span 
                  className="w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] text-black"
                  style={{ backgroundColor: primaryColor }}
                >2</span>
                <span className="opacity-80">{lang === 'fr' ? 'Ajoutez au Wallet' : 'Wallet sichern'}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span 
                  className="w-5 h-5 rounded-full flex items-center justify-center font-black text-[10px] text-black"
                  style={{ backgroundColor: primaryColor }}
                >3</span>
                <span className="opacity-80">{lang === 'fr' ? 'Profitez !' : 'Prämie holen'}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] opacity-50 font-semibold tracking-wide">
              <span>Apple Wallet · Google Wallet</span>
              <span>treue.marketif.de</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div id="table-stand-overlay" className="fixed inset-0 z-[100] flex items-start justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto print:overflow-visible">
      {/* Container with print styles */}
      <style jsx global>{`
        @media print {
          @page {
            size: ${format === 'tent' ? 'A4 landscape' : format === 'a5' ? 'A5 portrait' : 'A6 portrait'};
            margin: 6mm;
          }
          *, *::before, *::after {
            box-shadow: none !important;
            text-shadow: none !important;
          }
          html, body {
            background: #ffffff !important;
            color: #111827 !important;
            height: 100% !important;
            max-height: 100vh !important;
            overflow: hidden !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden;
          }
          #table-stand-overlay {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            max-height: 100vh !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
            overflow: hidden !important;
            z-index: 9999999 !important;
            visibility: visible !important;
            display: flex !important;
            flex-direction: column !important;
          }
          #table-stand-dialog {
            position: static !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            max-width: 100% !important;
            width: 100% !important;
            height: 100% !important;
            max-height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 0 !important;
            visibility: visible !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
            flex: 1 1 100% !important;
          }
          #printable-table-stand {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            height: 100% !important;
            max-height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #111827 !important;
            visibility: visible !important;
            box-sizing: border-box !important;
            display: flex !important;
            flex-direction: column !important;
            flex: 1 1 100% !important;
          }
          #printable-table-stand * {
            visibility: visible !important;
          }
          .no-print {
            display: none !important;
            height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
        }
      `}</style>

      <div id="table-stand-dialog" className="bg-[#121212] border border-white/10 w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl my-auto text-white print:bg-white print:border-none print:shadow-none print:rounded-none">
        
        {/* HEADER CONTROLS (NO PRINT) */}
        <div className="p-4 sm:p-6 border-b border-white/10 flex flex-wrap items-center justify-between gap-4 no-print bg-[#181818]">
          <div className="flex items-center gap-3">
            <div 
              className="p-3 rounded-2xl border shadow-md font-bold"
              style={{ backgroundColor: `${primaryColor}22`, borderColor: `${primaryColor}44`, color: primaryColor }}
            >
              <Store size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {lang === 'fr' ? 'Chevalet de Table & Présentoir QR' : 'Tischaufsteller & Theken-Display'}
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-white font-semibold">
                  {merchant?.name}
                </span>
              </h2>
              <p className="text-xs text-white/50">
                {lang === 'fr' 
                  ? 'Générez et imprimez des présentoirs QR professionnels pour vos tables et comptoir' 
                  : 'Druckfertige Vorlagen für Tische & Theke – Kunden scannen und treten sofort dem Treueprogramm bei'}
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <div className="flex items-center bg-black/60 border border-white/10 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setLang('de')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${lang === 'de' ? 'bg-[#8097ff] text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
              >
                DE
              </button>
              <button
                type="button"
                onClick={() => setLang('fr')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${lang === 'fr' ? 'bg-[#8097ff] text-black shadow-lg' : 'text-white/60 hover:text-white'}`}
              >
                FR
              </button>
            </div>

            {/* Print button */}
            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#8097ff] hover:bg-[#6c85ff] text-black rounded-xl text-xs font-bold transition-all shadow-lg hover:scale-105 active:scale-95"
              title={lang === 'fr' ? 'Imprimer / Enregistrer en PDF' : 'Drucken / Als PDF speichern'}
            >
              <Printer size={16} />
              <span>{lang === 'fr' ? 'Imprimer / PDF' : 'Drucken / Als PDF'}</span>
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-white/50 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition-all ml-1"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* CUSTOMIZATION CONTROLS TOOLBAR (NO PRINT) */}
        <div className="p-4 bg-[#141414] border-b border-white/5 flex flex-wrap items-center justify-between gap-4 no-print text-xs">
          {/* Format selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-white/50 font-medium flex items-center gap-1">
              <Layers size={14} /> {lang === 'fr' ? 'Format :' : 'Format :'}
            </span>
            <button
              type="button"
              onClick={() => setFormat('tent')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${format === 'tent' ? 'bg-white/20 text-white border-white/40' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
              title={lang === 'fr' ? 'Chevalet pliable recto-verso (A4) – Idéal sans support' : 'Zweiseitiger Klappaufsteller (A4 Falten) – Ideal zum Hinstellen ohne Halter'}
            >
              {lang === 'fr' ? 'Chevalet 2 Faces (Pliable A4)' : 'Klapp-Aufsteller (A4 Zelt)'}
            </button>
            <button
              type="button"
              onClick={() => setFormat('a6')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${format === 'a6' ? 'bg-white/20 text-white border-white/40' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
              title={lang === 'fr' ? 'Format A6 – Idéal pour les porte-menus en acrylique' : 'A6 Hochformat – Passend für klassische Acryl-Tischständer'}
            >
              {lang === 'fr' ? 'A6 (Support Acrylique)' : 'A6 (Acryl-Halter)'}
            </button>
            <button
              type="button"
              onClick={() => setFormat('a5')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${format === 'a5' ? 'bg-white/20 text-white border-white/40' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
              title={lang === 'fr' ? 'Format A5 – Parfait pour le comptoir et la caisse' : 'A5 Großformat – Perfekt für Theke und Kasse'}
            >
              {lang === 'fr' ? 'A5 (Présentoir Comptoir)' : 'A5 (Theken-Display)'}
            </button>
          </div>

          {/* Theme selector (Clean Weiß & Dark Luxury) */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-white/50 font-medium flex items-center gap-1">
              <Palette size={14} /> {lang === 'fr' ? 'Style :' : 'Design :'}
            </span>
            <button
              type="button"
              onClick={() => setTheme('white')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${theme === 'white' ? 'bg-white text-black border-white' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
            >
              {lang === 'fr' ? 'Blanc Pro (Éco)' : 'Clean Weiß (Druck)'}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`px-3 py-1.5 rounded-xl font-bold border transition-all ${theme === 'dark' ? 'bg-white/20 text-white border-white/40' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
            >
              {lang === 'fr' ? 'Noir Luxe' : 'Dark Luxury'}
            </button>
          </div>

          {/* Table Number Toggle */}
          <div className="flex items-center gap-2 bg-black/40 border border-white/10 px-3 py-1.5 rounded-xl">
            <label className="flex items-center gap-2 cursor-pointer select-none text-white/80">
              <input 
                type="checkbox" 
                checked={showTableNumber} 
                onChange={(e) => setShowTableNumber(e.target.checked)}
                className="rounded border-white/30 text-[#8097ff] focus:ring-0"
              />
              <span>{lang === 'fr' ? 'Numéro de Table :' : 'Tischnummer :'}</span>
            </label>
            {showTableNumber && (
              <input 
                type="text" 
                value={tableNumber} 
                onChange={(e) => setTableNumber(e.target.value)}
                placeholder="1"
                className="w-14 bg-white/10 border border-white/20 rounded-lg px-2 py-0.5 text-center text-white font-bold outline-none focus:border-[#8097ff]"
              />
            )}
          </div>
        </div>

        {/* ── PRINTABLE / PREVIEW CONTAINER ────────────────────────────────────────────── */}
        <div 
          id="printable-table-stand" 
          className="p-4 sm:p-8 bg-[#0a0a0a] flex items-center justify-center min-h-[560px] print:p-0 print:bg-white print:min-h-0"
        >
          {format === 'tent' ? (
            /* DUAL-FACED FOLDABLE TABLE TENT (A4 LANDSCAPE: LEFT & RIGHT SIDES) */
            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4 print:w-full print:max-w-none print:h-[98vh]">
              {/* Side 1 (Front Face) */}
              <div className="flex flex-col h-full">
                <TableStandCard />
                <p className="text-[10px] text-center text-white/30 print:text-gray-400 mt-2 font-mono">
                  {lang === 'fr' ? '▲ Face Avant · Plier au milieu' : '▲ Vorderseite · In der Mitte falten'}
                </p>
              </div>

              {/* Side 2 (Back Face) */}
              <div className="flex flex-col h-full">
                <TableStandCard isBackSide={true} />
                <p className="text-[10px] text-center text-white/30 print:text-gray-400 mt-2 font-mono">
                  {lang === 'fr' ? '▲ Face Arrière · Plier au milieu' : '▲ Rückseite · In der Mitte falten'}
                </p>
              </div>
            </div>
          ) : (
            /* SINGLE STAND (A6 or A5 PORTRAIT) */
            <div className={`w-full ${format === 'a6' ? 'max-w-sm' : 'max-w-md'} print:w-full print:max-w-none print:h-[98vh]`}>
              <TableStandCard />
            </div>
          )}
        </div>

        {/* BOTTOM HELPER FOOTER (NO PRINT) */}
        <div className="p-4 bg-[#141414] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 no-print text-xs text-white/60">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span>
              {lang === 'fr' 
                ? 'Conseil d’impression : Choisissez "Ajuster à la page" ou échelle 100% dans la boîte de dialogue d’impression.' 
                : 'Druck-Tipp: Wähle im Druckdialog "An Seite anpassen" oder 100% Skalierung für perfekte Passform.'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handlePrint}
              className="font-bold text-[#8097ff] hover:underline flex items-center gap-1"
            >
              <Printer size={14} />
              <span>{lang === 'fr' ? 'Lancer l’impression maintenant' : 'Jetzt drucken'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
