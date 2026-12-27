'use client';

import { useState, useEffect } from 'react';
import { Users, Coffee, Gift, Activity, CreditCard, RefreshCw, Trash2, AlertTriangle, Unlock, Lock, LogOut, BarChart2, BarChart3, Store, DollarSign, Download, FileText, X, Edit3, Search, Filter, RotateCcw, MessageCircle, Mail, Check, ExternalLink, Copy } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { ADMIN_DICT } from '@/locales/admin';
import InvoiceModal from '@/components/InvoiceModal';
import ReportModal from '@/components/ReportModal';

export default function DashboardPage() {
  const [adminLang, setAdminLang] = useState('de');
  const t = ADMIN_DICT[adminLang as keyof typeof ADMIN_DICT] || ADMIN_DICT.de;

  useEffect(() => {
    if (localStorage.getItem('admin_lang')) {
      setAdminLang(localStorage.getItem('admin_lang') as string);
    }
  }, []);

  const handleLangChange = (l: string) => {
    setAdminLang(l);
    localStorage.setItem('admin_lang', l);
  };
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [customerCount, setCustomerCount] = useState(0);
  const [earnCount, setEarnCount] = useState(0);
  const [redeemCount, setRedeemCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  
  // B2B State
  const [merchantCount, setMerchantCount] = useState(0);
  const [merchantGrowthData, setMerchantGrowthData] = useState<any[]>([]);
  const [topMerchants, setTopMerchants] = useState<any[]>([]);
  const [allMerchants, setAllMerchants] = useState<any[]>([]);
  const [inactiveMerchants, setInactiveMerchants] = useState<any[]>([]);

  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'finances'>('overview');

  const [manualActivationMerchant, setManualActivationMerchant] = useState<any>(null);
  const [manualMonths, setManualMonths] = useState('12');
  const [manualActivating, setManualActivating] = useState(false);

  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [resetPinData, setResetPinData] = useState<{merchantId: string, currentPin: string} | null>(null);
  const [resetPinValue, setResetPinValue] = useState('');

  const [financesYear, setFinancesYear] = useState(2026);
  const [financesData, setFinancesData] = useState<any[]>([]);
  const [failedFinancesData, setFailedFinancesData] = useState<any[]>([]);
  const [stripeMrrCents, setStripeMrrCents] = useState<number | null>(null);
  const [stripeSubsCount, setStripeSubsCount] = useState<number>(0);
  const [stripeDiscountedCount, setStripeDiscountedCount] = useState<number>(0);
  const [stripeSubsList, setStripeSubsList] = useState<any[]>([]);
  const [financesLoading, setFinancesLoading] = useState(false);
  const [invoiceMerchant, setInvoiceMerchant] = useState<any>(null);
  const [reportMerchant, setReportMerchant] = useState<any>(null);
  const [manualInvoiceMerchantId, setManualInvoiceMerchantId] = useState<string>('');
  const [archivedInvoices, setArchivedInvoices] = useState<any[]>([]);
  const [archivedInvoicesLoading, setArchivedInvoicesLoading] = useState(false);
  const [editingArchivedInvoice, setEditingArchivedInvoice] = useState<{ merchant: any, invoice: any } | null>(null);
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCountry, setFilterCountry] = useState<'all' | 'de' | 'fr'>('all');
  const [filterPayment, setFilterPayment] = useState<'all' | 'stripe' | 'manual' | 'manual_expired' | 'none'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expired' | 'unpaid' | 'inactive'>('all');
  const [filterPackage, setFilterPackage] = useState<'all' | 'silber' | 'gold' | 'custom'>('all');


  const [showCreateMerchant, setShowCreateMerchant] = useState(false);
  const [newMerchantName, setNewMerchantName] = useState('');
  const [newMerchantColor, setNewMerchantColor] = useState('#D4AF37');
  const [newMerchantPackage, setNewMerchantPackage] = useState('custom');
  const [newMerchantPrice, setNewMerchantPrice] = useState('49');
  const [newMerchantSetupPrice, setNewMerchantSetupPrice] = useState('299');
  const [newMerchantLogo, setNewMerchantLogo] = useState('');
  const [newMerchantSymbol, setNewMerchantSymbol] = useState('⭐');
  const [newMerchantStampType, setNewMerchantStampType] = useState<'emoji' | 'logo'>('emoji');
  const [newMerchantStampLogo, setNewMerchantStampLogo] = useState('');
  const [newMerchantWalletLogo, setNewMerchantWalletLogo] = useState('');
  const [newMerchantUseWalletLogo, setNewMerchantUseWalletLogo] = useState(true);
  const [newMerchantStampLogoFill, setNewMerchantStampLogoFill] = useState(false);
  const [newMerchantLanguage, setNewMerchantLanguage] = useState('de');
  const [newMerchantStampGoal, setNewMerchantStampGoal] = useState<number>(9);
  const [newMerchantRewardText, setNewMerchantRewardText] = useState('');
  const [newMerchantContactName, setNewMerchantContactName] = useState('');
  const [newMerchantContactPhone, setNewMerchantContactPhone] = useState('');
  const [newMerchantContactEmail, setNewMerchantContactEmail] = useState('');
  const [newMerchantAddress, setNewMerchantAddress] = useState('');
  const [creatingMerchant, setCreatingMerchant] = useState(false);
  const [createdMerchantResult, setCreatedMerchantResult] = useState<any>(null);

  const [confirmDeleteMerchant, setConfirmDeleteMerchant] = useState<any>(null);
  const [deletingMerchant, setDeletingMerchant] = useState(false);
  const [newsMessage, setNewsMessage] = useState('');
  const [activeNews, setActiveNews] = useState('');
  const [newsLoading, setNewsLoading] = useState(false);

  // Edit Merchant State
  const [editMerchant, setEditMerchant] = useState<any>(null);
  const [editMerchantName, setEditMerchantName] = useState('');
  const [editMerchantColor, setEditMerchantColor] = useState('');
  const [editMerchantLogo, setEditMerchantLogo] = useState('');
  const [editMerchantWalletLogo, setEditMerchantWalletLogo] = useState('');
  const [editMerchantStampSymbol, setEditMerchantStampSymbol] = useState('⭐');
  const [editMerchantStampType, setEditMerchantStampType] = useState<'emoji' | 'logo'>('emoji');
  const [editMerchantStampLogo, setEditMerchantStampLogo] = useState('');
  const [editMerchantUseWalletLogo, setEditMerchantUseWalletLogo] = useState(true);
  const [editMerchantStampLogoFill, setEditMerchantStampLogoFill] = useState(false);
  const [editMerchantRewardText, setEditMerchantRewardText] = useState('');
  const [editMerchantStampGoal, setEditMerchantStampGoal] = useState<number>(9);
  const [editMerchantLanguage, setEditMerchantLanguage] = useState('de');
  const [editMerchantContactName, setEditMerchantContactName] = useState('');
  const [editMerchantContactPhone, setEditMerchantContactPhone] = useState('');
  const [editMerchantContactEmail, setEditMerchantContactEmail] = useState('');
  const [editMerchantAddress, setEditMerchantAddress] = useState('');
  const [editMerchantPackage, setEditMerchantPackage] = useState('silber');
  const [editMerchantCustomPrice, setEditMerchantCustomPrice] = useState('49');
  const [editMerchantSetupPrice, setEditMerchantSetupPrice] = useState('299');
  const [savingEditMerchant, setSavingEditMerchant] = useState(false);

  useEffect(() => {
    if (editMerchant) {
      setEditMerchantName(editMerchant.name || '');
      setEditMerchantColor(editMerchant.primary_color || '#D4AF37');
      setEditMerchantLogo(editMerchant.logo_url || '');
      setEditMerchantWalletLogo(editMerchant.push_settings?.wallet_logo_url || editMerchant.wallet_logo_url || '');
      setEditMerchantStampSymbol(editMerchant.stamp_symbol || '⭐');
      const customStampLogo = editMerchant.push_settings?.stamp_logo_url || editMerchant.stamp_logo_url || '';
      const useWalletLogo = editMerchant.push_settings?.use_wallet_logo_as_stamp !== undefined
        ? !!editMerchant.push_settings?.use_wallet_logo_as_stamp
        : (editMerchant.push_settings?.use_main_logo_as_stamp !== undefined ? !!editMerchant.push_settings?.use_main_logo_as_stamp : true);
      setEditMerchantUseWalletLogo(useWalletLogo);
      setEditMerchantStampLogoFill(!!editMerchant.push_settings?.stamp_logo_fill);
      setEditMerchantStampLogo(customStampLogo);
      setEditMerchantStampType(useWalletLogo || customStampLogo ? 'logo' : 'emoji');
      setEditMerchantRewardText(editMerchant.reward_text || '');
      setEditMerchantStampGoal(editMerchant.stamp_goal || 9);
      setEditMerchantLanguage(editMerchant.language || 'de');
      setEditMerchantContactName(editMerchant.contact_name || '');
      setEditMerchantContactPhone(editMerchant.contact_phone || '');
      setEditMerchantContactEmail(editMerchant.contact_email || '');
      setEditMerchantAddress(editMerchant.address || '');
      setEditMerchantPackage(editMerchant.package_type || 'silber');
      setEditMerchantCustomPrice(
        editMerchant.custom_price !== undefined && editMerchant.custom_price !== null && !isNaN(Number(editMerchant.custom_price))
          ? editMerchant.custom_price.toString()
          : (editMerchant.push_settings?.custom_price !== undefined && editMerchant.push_settings?.custom_price !== null && !isNaN(Number(editMerchant.push_settings?.custom_price))
            ? editMerchant.push_settings.custom_price.toString()
            : '49')
      );
      setEditMerchantSetupPrice(
        editMerchant.setup_price !== undefined && editMerchant.setup_price !== null && !isNaN(Number(editMerchant.setup_price))
          ? editMerchant.setup_price.toString()
          : (editMerchant.push_settings?.setup_price !== undefined && editMerchant.push_settings?.setup_price !== null && !isNaN(Number(editMerchant.push_settings?.setup_price))
            ? editMerchant.push_settings.setup_price.toString()
            : '0')
      );
    }
  }, [editMerchant]);

  const handleSendNews = async (isActive: boolean) => {
    setNewsLoading(true);
    try {
      const res = await fetch('/api/admin/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ password: '2025', message: newsMessage, isActive })
      });
      const data = await res.json();
      if (data.success) {
        setActiveNews(isActive ? newsMessage : '');
        if (!isActive) setNewsMessage('');
        showToast(t.successSaved || 'Erfolgreich gespeichert!', 'success');
      }
    } catch(e) {
      showToast(t.error || 'Fehler', 'error');
    }
    setNewsLoading(false);
  };

  const handleSaveMerchant = async () => {
    if (!editMerchant) return;
    setSavingEditMerchant(true);
    try {
      const res = await fetch('/api/admin/update-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ 
          password: '2025', 
          merchantId: editMerchant.id,
          name: editMerchantName,
          primaryColor: editMerchantColor,
          logoUrl: editMerchantLogo,
          walletLogoUrl: editMerchantWalletLogo,
          stampSymbol: editMerchantStampSymbol,
          stampLogoUrl: editMerchantStampType === 'logo' && !editMerchantUseWalletLogo ? editMerchantStampLogo : null,
          useWalletLogoAsStamp: editMerchantStampType === 'logo' && editMerchantUseWalletLogo,
          stampLogoFill: editMerchantStampType === 'logo' && editMerchantStampLogoFill,
          rewardText: editMerchantRewardText,
          stampGoal: editMerchantStampGoal,
          language: editMerchantLanguage,
          contactName: editMerchantContactName,
          contactPhone: editMerchantContactPhone,
          contactEmail: editMerchantContactEmail,
          address: editMerchantAddress,
          packageType: editMerchantPackage,
          customPrice: editMerchantPackage === 'custom' && editMerchantCustomPrice !== '' && editMerchantCustomPrice !== undefined && !isNaN(Number(editMerchantCustomPrice))
            ? parseFloat(editMerchantCustomPrice)
            : (editMerchantPackage === 'custom' ? 0 : null),
          setupPrice: editMerchantSetupPrice !== '' && editMerchantSetupPrice !== undefined && !isNaN(Number(editMerchantSetupPrice))
            ? parseFloat(editMerchantSetupPrice)
            : 0
        })
      });
      const data = await res.json();
      if (data.success) {
        const savedCustomPrice = editMerchantPackage === 'custom' && editMerchantCustomPrice !== '' && !isNaN(Number(editMerchantCustomPrice))
          ? parseFloat(editMerchantCustomPrice)
          : (editMerchantPackage === 'custom' ? 0 : null);
        const savedSetupPrice = editMerchantSetupPrice !== '' && !isNaN(Number(editMerchantSetupPrice))
          ? parseFloat(editMerchantSetupPrice)
          : 0;

        setAllMerchants(prev => prev.map(m => {
          if (m.id === editMerchant.id) {
            return {
              ...m,
              name: editMerchantName,
              primary_color: editMerchantColor,
              logo_url: editMerchantLogo,
              reward_text: editMerchantRewardText,
              stamp_goal: editMerchantStampGoal,
              language: editMerchantLanguage,
              contact_name: editMerchantContactName,
              contact_phone: editMerchantContactPhone,
              contact_email: editMerchantContactEmail,
              address: editMerchantAddress,
              package_type: editMerchantPackage,
              custom_price: savedCustomPrice,
              setup_price: savedSetupPrice,
              stamp_symbol: editMerchantStampSymbol,
              push_settings: {
                ...m.push_settings,
                custom_price: savedCustomPrice,
                setup_price: savedSetupPrice,
                wallet_logo_url: editMerchantWalletLogo,
                stamp_logo_url: editMerchantStampType === 'logo' && !editMerchantUseWalletLogo ? editMerchantStampLogo : null,
                use_wallet_logo_as_stamp: editMerchantStampType === 'logo' && editMerchantUseWalletLogo,
                stamp_logo_fill: editMerchantStampType === 'logo' && editMerchantStampLogoFill,
              }
            };
          }
          return m;
        }));

        showToast('Händler erfolgreich aktualisiert', 'success');
        setEditMerchant(null);
        fetchData();
      } else {
        showToast(data.error || 'Fehler beim Speichern', 'error');
      }
    } catch (e) {
      showToast('Fehler beim Speichern', 'error');
    }
    setSavingEditMerchant(false);
  };

  const fetchFinances = async (year: number) => {
    setFinancesLoading(true);
    try {
      const res = await fetch('/api/admin/finances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ password: '2025', year })
      });
      const data = await res.json();
      if (data.success) {
        setFinancesData(data.invoices || []);
        setFailedFinancesData(data.failedInvoices || []);
        setStripeMrrCents(data.stripeMrrCents !== undefined ? data.stripeMrrCents : 0);
        setStripeSubsCount(data.activeSubscriptionsCount || 0);
        setStripeDiscountedCount(data.discountedSubscriptionsCount || 0);
        setStripeSubsList(data.subscriptions || []);
      }
    } catch (e: any) {
      console.error(e);
    } finally {
      setFinancesLoading(false);
    }
  };

  const fetchArchivedInvoices = async () => {
    setArchivedInvoicesLoading(true);
    try {
      const res = await fetch('/api/admin/manual-invoice', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
      });
      const data = await res.json();
      if (data.success) {
        setArchivedInvoices(data.invoices || []);
      }
    } catch (err) {
      console.error('Failed to load archived invoices:', err);
    } finally {
      setArchivedInvoicesLoading(false);
    }
  };

  const handleDeleteArchivedInvoice = async (merchantId: string, invoiceId: string) => {
    if (!confirm(t.deleteInvoiceConfirm || 'Möchtest du diese Rechnung wirklich aus dem Archiv löschen?')) {
      return;
    }
    try {
      const res = await fetch('/api/admin/manual-invoice', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_auth')}`
        },
        body: JSON.stringify({ merchantId, invoiceId }),
      });
      const data = await res.json();
      if (data.success) {
        setArchivedInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
        showToast(t.invoiceDeletedToast || 'Rechnung aus dem Archiv gelöscht', 'success');
      } else {
        showToast(data.error || 'Fehler beim Löschen', 'error');
      }
    } catch (err) {
      console.error('Failed to delete invoice:', err);
      showToast('Fehler beim Löschen', 'error');
    }
  };

  const handleSendPaymentReminderEmail = async (merchant: any) => {
    const targetEmail = merchant.contact_email || merchant.push_settings?.contact_email;
    if (!targetEmail) {
      showToast(adminLang === 'fr' ? 'Aucune adresse e-mail trouvée pour ce commerçant' : 'Keine E-Mail-Adresse für diesen Händler hinterlegt', 'error');
      return;
    }
    setSendingReminderId(merchant.id);
    try {
      const res = await fetch('/api/cron/payment-reminder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_auth')}`
        },
        body: JSON.stringify({ merchantId: merchant.id, force: true }),
      });
      const data = await res.json();
      if (data.success && data.sentCount > 0) {
        showToast(t.reminderEmailSent || 'Erinnerungs-E-Mail erfolgreich gesendet!', 'success');
        setAllMerchants(prev => prev.map(m => {
          if (m.id === merchant.id) {
            return {
              ...m,
              push_settings: {
                ...m.push_settings,
                last_reminder_email_sent_at: new Date().toISOString(),
              }
            };
          }
          return m;
        }));
      } else {
        showToast(data.details?.[0]?.error || (adminLang === 'fr' ? 'Impossible d\'envoyer l\'e-mail' : 'Konnte E-Mail nicht senden'), 'error');
      }
    } catch (err: any) {
      console.error('Failed to send reminder email:', err);
      showToast(adminLang === 'fr' ? 'Erreur lors de l\'envoi' : 'Fehler beim Senden der E-Mail', 'error');
    } finally {
      setSendingReminderId(null);
    }
  };

  const handleExportCSV = () => {
    const now = Date.now();
    const listToExport = allMerchants.filter((m: any) => {
      const isManual = m.stripe_subscription_id === 'manual_invoice';
      const isStripe = !!m.stripe_subscription_id && !isManual;
      const periodEndMs = m.current_period_end ? new Date(m.current_period_end).getTime() : null;
      const isExpired = periodEndMs !== null ? periodEndMs < now : false;
      const isActivePaid = (isStripe && (m.subscription_status === 'active' || m.subscription_status === 'trialing')) ||
                           (isManual && !isExpired && m.subscription_status === 'active');
      const isOverdue = (isManual && isExpired) || (isStripe && (m.subscription_status === 'past_due' || isExpired));

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = m.name?.toLowerCase().includes(q);
        const matchSlug = m.slug?.toLowerCase().includes(q);
        if (!matchName && !matchSlug) return false;
      }
      if (filterCountry !== 'all') {
        const isFr = m.language === 'fr';
        if (filterCountry === 'fr' && !isFr) return false;
        if (filterCountry === 'de' && isFr) return false;
      }
      if (filterPayment !== 'all') {
        if (filterPayment === 'manual' && (!isManual || isExpired)) return false;
        if (filterPayment === 'manual_expired' && (!isManual || !isExpired)) return false;
        if (filterPayment === 'stripe' && (!m.stripe_subscription_id || isManual)) return false;
        if (filterPayment === 'none' && m.stripe_subscription_id) return false;
      }
      if (filterStatus !== 'all') {
        if (filterStatus === 'active' && !isActivePaid) return false;
        if (filterStatus === 'expired' && !isOverdue) return false;
        if (filterStatus === 'unpaid' && (isActivePaid || isOverdue)) return false;
        if (filterStatus === 'inactive' && m.is_active !== false) return false;
      }
      if (filterPackage !== 'all') {
        const pkg = m.package_type || 'silber';
        if (pkg !== filterPackage) return false;
      }
      return true;
    });

    const isFr = adminLang === 'fr';
    const headers = isFr
      ? ['ID', 'Nom du Partenaire', 'Slug', 'Pays', 'Forfait', 'Prix Mensuel (€)', 'Setup Payé', 'Clients', 'Statut', 'Mode de paiement', 'Date d\'échéance', 'Contact', 'Email', 'Téléphone', 'Adresse']
      : ['ID', 'Partner Name', 'Slug', 'Land', 'Paket', 'Monatspreis (€)', 'Setup Bezahlt', 'Kunden', 'Status', 'Zahlungsart', 'Ablaufdatum', 'Ansprechpartner', 'E-Mail', 'Telefon', 'Adresse'];

    const escapeCell = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = listToExport.map((m: any) => {
      const isManual = m.stripe_subscription_id === 'manual_invoice';
      const isStripe = !!m.stripe_subscription_id && !isManual;
      const periodEndMs = m.current_period_end ? new Date(m.current_period_end).getTime() : null;
      const isExpired = periodEndMs !== null ? periodEndMs < now : false;

      let statusText = isFr ? 'Inconnu' : 'Unbekannt';
      if (m.is_active === false) {
        statusText = isFr ? 'Désactivé' : 'Deaktiviert';
      } else if (isStripe) {
        statusText = m.subscription_status === 'active' ? (isFr ? 'Actif (Stripe)' : 'Aktiv (Stripe)') : (isFr ? 'En retard' : 'Überfällig');
      } else if (isManual) {
        statusText = isExpired ? (isFr ? 'Expiré' : 'Abgelaufen') : (isFr ? 'Actif (Manuel)' : 'Aktiv (Manuell)');
      } else {
        statusText = isFr ? 'Sans abonnement' : 'Ohne Abo';
      }

      let paymentText = isFr ? 'Aucun' : 'Keine';
      if (isStripe) paymentText = 'Stripe Abo';
      else if (isManual) paymentText = isFr ? 'Facture manuelle / Espèces' : 'Manuelle Rechnung / Bar';

      const pkgPrice = m.package_type === 'gold' ? '89' : (m.package_type === 'custom' ? (m.custom_price !== null && m.custom_price !== undefined ? String(m.custom_price) : '199') : '49');
      const countryText = m.language === 'fr' ? 'Maroc' : 'Deutschland';
      const setupPaidText = m.push_settings?.setup_fee_paid ? (isFr ? 'Oui' : 'Ja') : (isFr ? 'Non' : 'Nein');
      const expiryText = m.current_period_end ? new Date(m.current_period_end).toLocaleDateString(isFr ? 'fr-FR' : 'de-DE') : '-';

      return [
        escapeCell(m.id),
        escapeCell(m.name),
        escapeCell(m.slug),
        escapeCell(countryText),
        escapeCell(m.package_type?.toUpperCase() || 'SILBER'),
        escapeCell(pkgPrice),
        escapeCell(setupPaidText),
        escapeCell(m.customerCount || 0),
        escapeCell(statusText),
        escapeCell(paymentText),
        escapeCell(expiryText),
        escapeCell(m.contact_name || m.push_settings?.contact_name || ''),
        escapeCell(m.contact_email || m.push_settings?.contact_email || ''),
        escapeCell(m.contact_phone || m.push_settings?.contact_phone || ''),
        escapeCell(m.address || ''),
      ].join(';');
    });

    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `marketif-partner-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(t.exportCSVSuccess || 'Partnerliste erfolgreich als CSV exportiert!', 'success');
  };

  useEffect(() => {
    if (activeTab === 'finances' && isAuthorized) {
      fetchFinances(financesYear);
      fetchArchivedInvoices();
    }
  }, [activeTab, financesYear, isAuthorized]);

  const [loginLoading, setLoginLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoginLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('admin_auth', data.token);
        setIsAuthorized(true);
        setAuthError('');
      } else {
        setAuthError(data.error || (adminLang === 'fr' ? 'Mot de passe incorrect' : 'Passwort falsch'));
      }
    } catch (err: any) {
      setAuthError(adminLang === 'fr' ? 'Erreur de connexion' : 'Netzwerkfehler beim Anmelden');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleUnlockMerchant = async (merchantId: string) => {
    try {
      const response = await fetch('/api/admin/unlock-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ merchantId })
      });
      const data = await response.json();
      if (data.success) {
        showToast(adminLang === 'fr' ? 'Commerçant déverrouillé avec succès' : 'Händler erfolgreich entsperrt', 'success');
        setAllMerchants(prev => prev.map(m => m.id === merchantId ? { ...m, failed_login_attempts: 0, lockout_until: null } : m));
      } else {
        showToast(data.error || 'Fehler beim Entsperren', 'error');
      }
    } catch (e: any) {
      showToast('Systemfehler beim Entsperren', 'error');
    }
  };

  useEffect(() => {
    if (!!localStorage.getItem('admin_auth')) {
      setIsAuthorized(true);
    }
  }, []);

  const fetchData = async () => {
    if (!isAuthorized) return;
    setLoading(true);
    try {
      const response = await fetch('/api/admin/global', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ password: '2025' })
      });
      
      const res = await response.json();
      if (!response.ok || !res.success) {
        if (response.status === 401) {
          localStorage.removeItem('admin_auth');
          setIsAuthorized(false);
          setAuthError('Sitzung abgelaufen oder Passwort falsch. Bitte neu einloggen.');
        } else {
          setAuthError(res.error || 'Fehler beim Laden');
        }
        return;
      }

      const {
        customerCount: cc,
        earnCount: ec,
        redeemCount: rc,
        recentActivity: activity,
        customers: cust,
        merchants,
        recentStamps
      } = res.data;

      setCustomerCount(cc || 0);
      setEarnCount(ec || 0);
      setRedeemCount(rc || 0);
      setRecentActivity(activity || []);
      setCustomers(cust || []);
      setMerchantCount(merchants?.length || 0);

      // Merchant Growth Data
      const monthMap = new Map();
      const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
      
      const today = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        monthMap.set(`${months[d.getMonth()]} ${d.getFullYear()}`, 0);
      }

      if (merchants) {
        merchants.forEach((m: any) => {
          const date = new Date(m.created_at);
          const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
          if (monthMap.has(key)) {
            monthMap.set(key, monthMap.get(key) + 1);
          }
        });
      }
      setMerchantGrowthData(Array.from(monthMap, ([name, count]) => ({ name, count })));

      // Top Merchants & Inactive Partners
      if (merchants) {
        const merchantActivity = new Map();
        merchants.forEach((m: any) => merchantActivity.set(m.id, { ...m, recentStamps: 0, lastActivity: null }));

        if (recentStamps) {
          recentStamps.forEach((stamp: any) => {
            const mId = stamp.customers_loyality?.merchant_id;
            if (mId && merchantActivity.has(mId)) {
              const m = merchantActivity.get(mId);
              m.recentStamps += stamp.amount || 1;
              const stampDate = new Date(stamp.created_at);
              if (!m.lastActivity || stampDate > m.lastActivity) {
                m.lastActivity = stampDate;
              }
            }
          });
        }

        const allMapped = Array.from(merchantActivity.values());
        
        // Top Merchants
        const top = [...allMapped].sort((a, b) => b.recentStamps - a.recentStamps).filter(m => m.recentStamps > 0);
        setTopMerchants(top);
        setAllMerchants([...allMapped].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));

        // Inactive (no activity in last 7 days)
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const inactive = allMapped.filter(m => !m.lastActivity || m.lastActivity < sevenDaysAgo);
        setInactiveMerchants(inactive);
      }

    } catch (err) {
      console.error(err);
      setAuthError('Netzwerkfehler');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAuthorized]);

  const deleteCustomer = async (customer: any) => {
    setDeleting(true);
    try {
      const response = await fetch('/api/admin/delete-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ customerId: customer.id })
      });
      const result = await response.json();
      if (result.success) {
        setCustomers(prev => prev.filter(c => c.id !== customer.id));
        setCustomerCount(prev => prev - 1);
        setConfirmDelete(null);
      } else {
        showToast((t.errorDeleting || 'Fehler beim Löschen: ') + result.error, 'error');
      }
    } catch (err: any) {
      showToast((t.networkErrorDeleting || 'Netzwerkfehler beim Löschen: ') + err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const toggleMerchant = async (merchantId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/admin/toggle-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ merchantId, isActive: !currentStatus })
      });
      const result = await response.json();
      if (result.success) {
        setTopMerchants(prev => prev.map(m => m.id === merchantId ? { ...m, is_active: !currentStatus } : m));
      setAllMerchants(prev => prev.map(m => m.id === merchantId ? { ...m, is_active: !currentStatus } : m));
      } else {
        showToast((t.errorGeneric || 'Fehler: ') + result.error, 'error');
      }
    } catch (err) {
      showToast(t.networkError || 'Netzwerkfehler', 'error');
    }
  };

  const handleCreateMerchant = async () => {
    if (!newMerchantName || !newMerchantColor) return;
    setCreatingMerchant(true);
    try {
      const response = await fetch('/api/admin/create-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ 
          password: '2025', 
          name: newMerchantName, 
          primaryColor: newMerchantColor, 
          logoUrl: newMerchantLogo, 
          walletLogoUrl: newMerchantWalletLogo,
          stampSymbol: newMerchantSymbol, 
          stampLogoUrl: newMerchantStampType === 'logo' && !newMerchantUseWalletLogo ? newMerchantStampLogo : null,
          useWalletLogoAsStamp: newMerchantStampType === 'logo' && newMerchantUseWalletLogo,
          stampLogoFill: newMerchantStampType === 'logo' && newMerchantStampLogoFill,
          language: newMerchantLanguage, 
          packageType: newMerchantPackage, 
          customPrice: newMerchantPackage === 'custom' ? parseFloat(newMerchantPrice) : null, 
          setupPrice: parseFloat(newMerchantSetupPrice) || 0,
          stampGoal: newMerchantStampGoal, 
          rewardText: newMerchantRewardText,
          contactName: newMerchantContactName,
          contactPhone: newMerchantContactPhone,
          contactEmail: newMerchantContactEmail,
          address: newMerchantAddress
        })
      });
      const data = await response.json();
      if (data.success) {
        setCreatedMerchantResult(data.merchant);
        fetchData();
      } else {
        showToast((t.errorGeneric || 'Fehler: ') + data.error, 'error');
      }
    } catch (e: any) {
      showToast((t.systemError || 'Systemfehler: ') + e.message, 'error');
    } finally {
      setCreatingMerchant(false);
    }
  };

  
  const copyMerchantLink = (url: string, label: string) => {
    navigator.clipboard.writeText(url);
    showToast(`${label} kopiert!`, 'success');
  };

  const handleResetPin = (merchantId: string, currentPin: string) => {
    setResetPinData({ merchantId, currentPin });
    setResetPinValue('');
  };

  const handleDeleteMerchant = async () => {
    if (!confirmDeleteMerchant) return;
    setDeletingMerchant(true);
    try {
      const response = await fetch('/api/admin/delete-merchant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ 
          password: '2025', 
          merchantId: confirmDeleteMerchant.id
        })
      });
      const data = await response.json();
      if (data.success) {
        setAllMerchants(prev => prev.filter(m => m.id !== confirmDeleteMerchant.id));
        setTopMerchants(prev => prev.filter(m => m.id !== confirmDeleteMerchant.id));
        setMerchantCount(prev => prev - 1);
        setConfirmDeleteMerchant(null);
      } else {
        showToast((t.errorGeneric || 'Fehler: ') + data.error, 'error');
      }
    } catch (e: any) {
      showToast((t.systemError || 'Systemfehler: ') + e.message, 'error');
    } finally {
      setDeletingMerchant(false);
    }
  };

  const handleManualActivation = async () => {
    if (!manualActivationMerchant) return;
    setManualActivating(true);
    try {
      const res = await fetch('/api/admin/manual-activation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
        body: JSON.stringify({ password: '2025', merchantId: manualActivationMerchant.id, months: manualMonths })
      });
      if (res.ok) {
        setManualActivationMerchant(null);
        fetchData();
      } else {
        let errMsg = '';
        try {
           const errData = await res.json();
           errMsg = errData.error || res.statusText;
        } catch(e) {
           errMsg = res.statusText;
        }
        showToast((t.errorManualActivation || 'Fehler: ') + errMsg, 'error');
      }
    } catch (e: any) {
      console.error(e);
      showToast((t.systemError || 'Systemfehler: ') + e.message, 'error');
    } finally {
      setManualActivating(false);
    }
  };

  if (!isAuthorized) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4" style={{ background: '#050505' }}>
        <div className="w-full max-w-md p-8 rounded-[40px] relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #0A0A0A 0%, #111111 100%)', border: '1px solid rgba(212, 175, 55, 0.15)' }}>
          <div className="text-center mb-8">
            <img src="/Marketif_LOGO_Symbol.png" alt="Marketif" className="h-16 w-auto mx-auto mb-6 opacity-90" style={{ filter: 'brightness(0) invert(1)' }} />
            <h1 className="text-2xl font-bold text-white mb-2">{t.loginAdminTitle}</h1>
            <p className="text-white/40 text-sm">{t.enterPasswordDesc}</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black/50 border border-[#D4AF37]/20 rounded-2xl px-6 py-4 text-center text-white outline-none focus:border-[#D4AF37] transition-all"
              placeholder="Passwort"
              autoFocus
            />
            {authError && <p className="text-red-500 text-xs text-center font-medium bg-red-500/10 border border-red-500/20 p-3 rounded-xl">{authError}</p>}
            <button 
              type="submit" 
              disabled={loginLoading}
              className="w-full py-4 rounded-2xl font-bold uppercase tracking-widest text-black transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2" 
              style={{ background: 'linear-gradient(135deg, #B8943B, #E8C968)' }}
            >
              {loginLoading ? <RefreshCw size={18} className="animate-spin" /> : (t.loginBtn || 'Anmelden')}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-6 md:p-8" style={{ background: '#050505' }}>
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
        
        {/* Header */}
        <header className="border-b border-white/10 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img src="/Marketif_LOGO_Symbol.png" alt="Marketif" className="h-10 w-auto" style={{ filter: 'brightness(0) invert(1)' }} />
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">
                Marketif <span style={{ color: '#D4AF37' }}>Loyalty</span>
              </h1>
              <p className="text-white/50 mt-0.5 font-medium text-sm">{t.adminDashboard}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <select 
              value={adminLang}
              onChange={(e) => handleLangChange(e.target.value)}
              className="bg-[#111111] border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none"
            >
              <option value="de">🇩🇪 DE</option>
              <option value="fr">🇫🇷 FR</option>
            </select>
            <button onClick={fetchData} disabled={loading} className="p-3 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 transition-all">
              <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => { localStorage.removeItem('admin_auth'); setIsAuthorized(false); }} className="p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500/10 transition-all">
              <LogOut size={20} />
            </button>
          </div>
        </header>

        {/* Security Notification Banner for Locked Merchants */}
        {(() => {
          const lockedMerchants = allMerchants.filter((m: any) => 
            (m.failed_login_attempts >= 5) || 
            (m.lockout_until && new Date(m.lockout_until) > new Date())
          );

          if (lockedMerchants.length === 0) return null;

          return (
            <div className="p-5 md:p-6 rounded-3xl bg-red-500/10 border-2 border-red-500/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-red-500 text-white rounded-2xl font-black shrink-0 animate-pulse">
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-white font-black text-base md:text-lg">
                        {adminLang === 'fr' ? '🚨 Alerte Sécurité : Compte(s) Händler Bloqué(s)' : '🚨 Sicherheits-Alarm: Händler-Account(s) gesperrt'}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-red-500 text-white">
                        {lockedMerchants.length} {adminLang === 'fr' ? 'bloqué(s)' : 'gesperrt'}
                      </span>
                    </div>
                    <p className="text-red-200/80 text-xs mt-0.5">
                      {adminLang === 'fr'
                        ? 'Ce(s) commerçant(s) ont échoué 5 tentatives de mot de passe et ont besoin de votre assistance.'
                        : 'Folgende Händler haben 5-mal ein falsches Passwort eingegeben. Bitte kontaktiere sie oder schalte sie frei:'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {lockedMerchants.map((m: any) => (
                  <div key={m.id} className="p-4 rounded-2xl bg-black/70 border border-red-500/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 font-bold flex items-center justify-center shrink-0 border border-red-500/30 text-base">
                        {m.language === 'fr' ? '🇲🇦' : '🇩🇪'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-white font-bold text-sm truncate">{m.name}</div>
                        <div className="text-white/50 text-xs font-mono">
                          Slug: <span className="text-[#D4AF37]">{m.slug}</span> · PIN: <strong className="text-white bg-white/10 px-1.5 py-0.5 rounded">{m.admin_pin}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {m.contact_phone && (
                        <a
                          href={`https://wa.me/${(() => {
                            let p = m.contact_phone.replace(/[^0-9+]/g, '');
                            if (p.startsWith('+')) return p.substring(1);
                            if (p.startsWith('00')) return p.substring(2);
                            if (p.startsWith('0')) return (m.language === 'fr' ? '212' : '49') + p.substring(1);
                            return p;
                          })()}?text=${encodeURIComponent(m.language === 'fr' 
                            ? `Bonjour ${m.contact_name || m.name}, nous avons vu que votre compte Marketif (${m.slug}) a été verrouillé. Votre code PIN est : ${m.admin_pin}. Nous venons de débloquer votre accès.` 
                            : `Hallo ${m.contact_name || m.name}, wir haben gesehen, dass dein Marketif Account (${m.slug}) gesperrt wurde. Deine PIN lautet: ${m.admin_pin}. Wir haben deinen Zugang soeben wieder freigeschaltet.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-2 bg-[#25D366] hover:bg-[#20bd5a] text-black font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
                          title="Per WhatsApp kontaktieren & PIN senden"
                        >
                          <MessageCircle size={14} /> WhatsApp
                        </a>
                      )}
                      <button
                        onClick={() => handleUnlockMerchant(m.id)}
                        className="px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
                        title="Account jetzt entsperren"
                      >
                        <Unlock size={14} /> {adminLang === 'fr' ? 'Débloquer' : 'Entsperren'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Navigation Tabs */}
        <div className="flex gap-4 border-b border-white/5 pb-1">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`pb-3 px-2 font-medium text-sm border-b-2 transition-all ${activeTab === 'overview' ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent text-white/40 hover:text-white/70'}`}
          >
            <div className="flex items-center gap-2"><Activity size={16}/> {t.tabOverview}</div>
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`pb-3 px-2 font-medium text-sm border-b-2 transition-all ${activeTab === 'analytics' ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent text-white/40 hover:text-white/70'}`}
          >
            <div className="flex items-center gap-2"><BarChart2 size={16}/> {t.tabAnalytics}</div>
          </button>
          <button 
            onClick={() => setActiveTab('finances')}
            className={`pb-3 px-2 font-medium text-sm border-b-2 transition-all ${activeTab === 'finances' ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent text-white/40 hover:text-white/70'}`}
          >
            <div className="flex items-center gap-2"><DollarSign size={16}/> {t.tabFinances}</div>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw size={32} className="animate-spin text-white/30" />
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in">
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20"><Store size={22} className="text-purple-500" /></div>
                  <h2 className="text-white/60 font-medium text-sm">{t.merchants}</h2>
                </div>
                <p className="text-4xl font-black text-white">{merchantCount}</p>
              </div>
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20"><Users size={22} className="text-blue-500" /></div>
                  <h2 className="text-white/60 font-medium text-sm">{t.users}</h2>
                </div>
                <p className="text-4xl font-black text-white">{customerCount}</p>
              </div>
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-green-500/10 rounded-2xl border border-green-500/20"><Coffee size={22} className="text-green-500" /></div>
                  <h2 className="text-white/60 font-medium text-sm">{t.stampsGiven}</h2>
                </div>
                <p className="text-4xl font-black text-white">{earnCount}</p>
              </div>
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 rounded-2xl" style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}><Gift size={22} style={{ color: '#D4AF37' }} /></div>
                  <h2 className="text-white/60 font-medium text-sm">{t.rewardsRedeemed}</h2>
                </div>
                <p className="text-4xl font-black text-white">{redeemCount}</p>
              </div>
            </div>

            
                {/* News Broadcast */}
                <div className="mt-6 p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20"><Activity size={22} className="text-indigo-500" /></div>
                    <h2 className="text-lg font-bold text-white">{t.newsBroadcast || 'System News (Broadcast)'}</h2>
                  </div>
                  {activeNews && (
                    <div className="mb-4 p-4 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-200">
                      <strong>{t.activeNewsLabel}</strong> {activeNews}
                    </div>
                  )}
                  <textarea 
                    value={newsMessage}
                    onChange={(e) => setNewsMessage(e.target.value)}
                    placeholder={t.newsPlaceholder || 'Nachricht an alle Händler-Dashboards...'}
                    className="w-full bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder-white/30 mb-4 min-h-[100px] resize-y focus:outline-none focus:border-indigo-500/50"
                  />
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleSendNews(true)}
                      disabled={newsLoading || !newsMessage.trim()}
                      className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
                    >
                      {newsLoading ? 'Lädt...' : (t.sendNews || 'News Senden')}
                    </button>
                    {activeNews && (
                      <button 
                        onClick={() => handleSendNews(false)}
                        disabled={newsLoading}
                        className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 text-red-500 font-bold rounded-xl transition-colors disabled:opacity-50"
                      >
                        {t.deactivateNews || 'News Deaktivieren'}
                      </button>
                    )}
                  </div>
                </div>

            {/* Customer Management */}
            <div className="rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="p-6 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Store size={20} className="text-white/60" />
                  <h2 className="text-lg font-bold text-white">{t.partnerMerchants}</h2>
                  <span className="text-xs text-white/40 font-medium ml-2">{merchantCount} {t.total}</span>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold rounded-lg transition-colors flex items-center gap-2 border border-white/10"
                    title={t.exportCSV || 'Als CSV exportieren'}
                  >
                    <Download size={16} className="text-[#D4AF37]" />
                    <span className="hidden sm:inline">{t.exportCSV || 'CSV Export'}</span>
                  </button>
                  <button 
                    onClick={() => setShowCreateMerchant(true)}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black text-sm font-bold rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Users size={16} />
                    {t.createMerchantBtn}
                  </button>
                </div>
              </div>

              {/* KPI Summary Cards: Auf einen Blick Übersicht */}
              {(() => {
                const now = Date.now();
                let countActivePaid = 0;
                let countOverdue = 0;
                let countNoAbo = 0;

                allMerchants.forEach((m: any) => {
                  const isManual = m.stripe_subscription_id === 'manual_invoice';
                  const isStripe = !!m.stripe_subscription_id && !isManual;
                  const periodEndMs = m.current_period_end ? new Date(m.current_period_end).getTime() : null;
                  const isExpired = periodEndMs !== null ? periodEndMs < now : false;

                  if (isStripe && (m.subscription_status === 'active' || m.subscription_status === 'trialing')) {
                    countActivePaid++;
                  } else if (isManual && !isExpired && m.subscription_status === 'active') {
                    countActivePaid++;
                  } else if ((isManual && isExpired) || (isStripe && (m.subscription_status === 'past_due' || isExpired))) {
                    countOverdue++;
                  } else {
                    countNoAbo++;
                  }
                });

                return (
                  <div className="p-4 sm:p-5 border-b border-white/5 bg-white/[0.015] grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* 1. Alle Partner */}
                    <button
                      onClick={() => { setFilterStatus('all'); setFilterPayment('all'); }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${filterStatus === 'all' && filterPayment === 'all' ? 'bg-white/10 border-[#D4AF37] ring-1 ring-[#D4AF37]' : 'bg-black/30 border-white/10 hover:border-white/20'}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider text-white/50 block mb-1">
                        👥 {t.kpiAllMerchants || 'Alle Partner'}
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black text-white">{allMerchants.length}</span>
                        <span className="text-[11px] text-white/40">{adminLang === 'fr' ? 'Total' : 'Gesamt'}</span>
                      </div>
                    </button>

                    {/* 2. Aktiv bezahlt */}
                    <button
                      onClick={() => { setFilterStatus('active'); setFilterPayment('all'); }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${filterStatus === 'active' ? 'bg-green-500/20 border-green-500 ring-1 ring-green-500' : 'bg-green-500/5 border-green-500/20 hover:border-green-500/40'}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider text-green-400 block mb-1">
                        🟢 {t.kpiActivePaid || 'Aktiv bezahlt'}
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black text-green-400">{countActivePaid}</span>
                        <span className="text-[11px] text-green-400/60 font-semibold">{adminLang === 'fr' ? 'Payé' : 'Bezahlt'}</span>
                      </div>
                    </button>

                    {/* 3. Überfällig / Abgelaufen */}
                    <button
                      onClick={() => { setFilterStatus('expired'); setFilterPayment('all'); }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${filterStatus === 'expired' ? 'bg-red-500/25 border-red-500 ring-2 ring-red-500 shadow-lg shadow-red-500/20' : countOverdue > 0 ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/50' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider text-red-400 block mb-1">
                        ⚠️ {t.kpiOverdue || 'Überfällig / Abgelaufen'}
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className={`text-2xl font-black ${countOverdue > 0 ? 'text-red-400 animate-pulse' : 'text-white/40'}`}>{countOverdue}</span>
                        <span className={`text-[11px] font-bold ${countOverdue > 0 ? 'text-red-400' : 'text-white/40'}`}>
                          {countOverdue > 0
                            ? (adminLang === 'fr' ? 'Paiement dû !' : 'Zahlung fällig!')
                            : (adminLang === 'fr' ? 'Tout payé' : 'Alles bezahlt')}
                        </span>
                      </div>
                    </button>

                    {/* 4. Ohne Abo */}
                    <button
                      onClick={() => { setFilterStatus('unpaid'); setFilterPayment('all'); }}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${filterStatus === 'unpaid' ? 'bg-white/15 border-white/40 ring-1 ring-white/40' : 'bg-white/[0.02] border-white/5 hover:border-white/20'}`}
                    >
                      <span className="text-[10px] uppercase font-bold tracking-wider text-white/50 block mb-1">
                        ⚪ {t.kpiNoAbo || 'Ohne Abo / Unbezahlt'}
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="text-2xl font-black text-white/70">{countNoAbo}</span>
                        <span className="text-[11px] text-white/40">{adminLang === 'fr' ? 'Sans abo' : 'Kein Abo'}</span>
                      </div>
                    </button>
                  </div>
                );
              })()}

              {/* Filter & Search Bar */}
              {(() => {
                const now = Date.now();
                const filteredList = allMerchants.filter((m: any) => {
                  const isManual = m.stripe_subscription_id === 'manual_invoice';
                  const isStripe = !!m.stripe_subscription_id && !isManual;
                  const periodEndMs = m.current_period_end ? new Date(m.current_period_end).getTime() : null;
                  const isExpired = periodEndMs !== null ? periodEndMs < now : false;
                  const isActivePaid = (isStripe && (m.subscription_status === 'active' || m.subscription_status === 'trialing')) ||
                                       (isManual && !isExpired && m.subscription_status === 'active');
                  const isOverdue = (isManual && isExpired) || (isStripe && (m.subscription_status === 'past_due' || isExpired));

                  if (searchQuery) {
                    const q = searchQuery.toLowerCase();
                    const matchName = m.name?.toLowerCase().includes(q);
                    const matchSlug = m.slug?.toLowerCase().includes(q);
                    if (!matchName && !matchSlug) return false;
                  }
                  if (filterCountry !== 'all') {
                    const isFr = m.language === 'fr';
                    if (filterCountry === 'fr' && !isFr) return false;
                    if (filterCountry === 'de' && isFr) return false;
                  }
                  if (filterPayment !== 'all') {
                    if (filterPayment === 'manual' && (!isManual || isExpired)) return false;
                    if (filterPayment === 'manual_expired' && (!isManual || !isExpired)) return false;
                    if (filterPayment === 'stripe' && (!m.stripe_subscription_id || isManual)) return false;
                    if (filterPayment === 'none' && m.stripe_subscription_id) return false;
                  }
                  if (filterStatus !== 'all') {
                    if (filterStatus === 'active' && !isActivePaid) return false;
                    if (filterStatus === 'expired' && !isOverdue) return false;
                    if (filterStatus === 'unpaid' && (isActivePaid || isOverdue)) return false;
                    if (filterStatus === 'inactive' && m.is_active !== false) return false;
                  }
                  if (filterPackage !== 'all') {
                    const pkg = m.package_type || 'silber';
                    if (pkg !== filterPackage) return false;
                  }
                  return true;
                });

                return (
                  <>
                    <div className="p-4 sm:p-5 border-b border-white/5 bg-white/[0.01] flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto flex-1">
                        {/* Search Input */}
                        <div className="relative flex-1 min-w-[180px] max-w-xs">
                          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={t.searchPlaceholder || "Händler nach Name oder Slug suchen..."}
                            className="w-full bg-[#111111] border border-white/10 rounded-xl pl-9 pr-8 py-2 text-white outline-none focus:border-[#D4AF37] text-xs placeholder:text-white/30"
                          />
                          {searchQuery && (
                            <button
                              onClick={() => setSearchQuery('')}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white p-1"
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>

                        {/* Country Filter Buttons */}
                        <div className="flex items-center gap-1 bg-[#111111] border border-white/10 p-1 rounded-xl">
                          <button
                            onClick={() => setFilterCountry('all')}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${filterCountry === 'all' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'}`}
                          >
                            {t.filterAllCountries || 'Alle'}
                          </button>
                          <button
                            onClick={() => setFilterCountry('de')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${filterCountry === 'de' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/40 hover:text-white'}`}
                          >
                            <span>🇩🇪</span> DE
                          </button>
                          <button
                            onClick={() => setFilterCountry('fr')}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${filterCountry === 'fr' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'text-white/40 hover:text-white'}`}
                          >
                            <span>🇲🇦</span> FR
                          </button>
                        </div>

                        {/* Payment Filter */}
                        <select
                          value={filterPayment}
                          onChange={(e) => setFilterPayment(e.target.value as any)}
                          className="bg-[#111111] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-[#D4AF37] text-xs font-medium"
                        >
                          <option className="bg-[#111111] text-white" value="all">{t.filterAllPayments || 'Alle Zahlungen'}</option>
                          <option className="bg-[#111111] text-white" value="stripe">{t.filterStripe || '💳 Stripe Abo'}</option>
                          <option className="bg-[#111111] text-white" value="manual">{t.filterManual || '📄 Manuelle Rechnung (Aktiv)'}</option>
                          <option className="bg-[#111111] text-white" value="manual_expired">{t.filterManualExpired || '⚠️ Manuell Abgelaufen'}</option>
                          <option className="bg-[#111111] text-white" value="none">{t.filterNoPayment || '❌ Kein Abo'}</option>
                        </select>

                        {/* Status Filter */}
                        <select
                          value={filterStatus}
                          onChange={(e) => setFilterStatus(e.target.value as any)}
                          className="bg-[#111111] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-[#D4AF37] text-xs font-medium"
                        >
                          <option className="bg-[#111111] text-white" value="all">{t.filterAllStatus || 'Alle Status'}</option>
                          <option className="bg-[#111111] text-white" value="active">{t.filterActive || '🟢 Aktiv (Bezahlt)'}</option>
                          <option className="bg-[#111111] text-white" value="expired">{t.filterExpired || '⚠️ Überfällig / Abgelaufen'}</option>
                          <option className="bg-[#111111] text-white" value="unpaid">{t.filterUnpaid || '❌ Ohne Abo / Unbezahlt'}</option>
                          <option className="bg-[#111111] text-white" value="inactive">{t.filterInactive || '🔴 Deaktiviert'}</option>
                        </select>

                        {/* Package Filter */}
                        <select
                          value={filterPackage}
                          onChange={(e) => setFilterPackage(e.target.value as any)}
                          className="bg-[#111111] border border-white/10 rounded-xl px-3 py-2 text-white outline-none focus:border-[#D4AF37] text-xs font-medium"
                        >
                          <option className="bg-[#111111] text-white" value="all">{t.filterAllPackages || 'Alle Pakete'}</option>
                          <option className="bg-[#111111] text-white" value="silber">Silber</option>
                          <option className="bg-[#111111] text-white" value="gold">Gold</option>
                          <option className="bg-[#111111] text-white" value="custom">Custom</option>
                        </select>
                      </div>


                      {/* Counter & Reset */}
                      <div className="flex items-center gap-3 text-xs text-white/50 shrink-0">
                        <span className="font-medium">
                          {typeof t.showingXOfY === 'function' ? t.showingXOfY(filteredList.length, allMerchants.length) : `${filteredList.length} von ${allMerchants.length}`}
                        </span>
                        {(searchQuery || filterCountry !== 'all' || filterPayment !== 'all' || filterStatus !== 'all' || filterPackage !== 'all') && (
                          <button
                            onClick={() => {
                              setSearchQuery('');
                              setFilterCountry('all');
                              setFilterPayment('all');
                              setFilterStatus('all');
                              setFilterPackage('all');
                            }}
                            className="flex items-center gap-1 text-[#D4AF37] hover:underline font-bold"
                          >
                            <RotateCcw size={12} />
                            {t.resetFilters || 'Zurücksetzen'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[1050px]">
                        <thead>
                          <tr style={{ background: 'rgba(255,255,255,0.03)' }} className="text-white/50 text-xs uppercase tracking-wider">
                            <th className="p-4 font-medium min-w-[180px]">{t.merchant}</th>
                            <th className="p-4 font-medium min-w-[150px]">{t.language || 'Land / Sprache'}</th>
                            <th className="p-4 font-medium min-w-[140px]">{t.slug}</th>
                            <th className="p-4 font-medium min-w-[100px]">{t.package}</th>
                            <th className="p-4 font-medium min-w-[100px]">{t.customers}</th>
                            <th className="p-4 font-medium min-w-[100px]">{t.status}</th>
                            <th className="p-4 font-medium min-w-[160px]">{t.aboAndPayment}</th>
                            <th className="p-4 font-medium min-w-[110px]">{t.registered}</th>
                            <th className="p-4 pr-6 font-medium text-right min-w-[180px]">{t.actions}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            const merchantStats = new Map();
                            customers.forEach((c: any) => {
                              const mId = c.merchant_id;
                              merchantStats.set(mId, (merchantStats.get(mId) || 0) + 1);
                            });

                            if (filteredList.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={9} className="p-12 text-center text-white/30 space-y-2">
                                    <Store size={28} className="mx-auto text-white/20" />
                                    <p className="text-sm font-medium">{t.noMerchantsFound || 'Keine Händler gefunden.'}</p>
                                    {(searchQuery || filterCountry !== 'all' || filterPayment !== 'all' || filterStatus !== 'all' || filterPackage !== 'all') && (
                                      <button
                                        onClick={() => {
                                          setSearchQuery('');
                                          setFilterCountry('all');
                                          setFilterPayment('all');
                                          setFilterStatus('all');
                                          setFilterPackage('all');
                                        }}
                                        className="text-xs text-[#D4AF37] hover:underline font-bold mt-2"
                                      >
                                        {t.resetFilters || 'Filter zurücksetzen'}
                                      </button>
                                    )}
                                  </td>
                                </tr>
                              );
                            }
                            
                            return filteredList.map((m: any) => (
                        <tr key={m.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0" style={{ background: `${m.primary_color || '#D4AF37'}20`, color: m.primary_color || '#D4AF37', border: `1px solid ${m.primary_color || '#D4AF37'}40` }}>
                                {m.name?.substring(0, 1)}
                              </div>
                              <span className="font-bold text-white text-sm">{m.name}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            {m.language === 'fr' ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 font-bold text-xs shadow-sm" title="Marokko (Französisch)">
                                <span className="text-sm">🇲🇦</span>
                                <span>Maroc (FR)</span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold text-xs shadow-sm" title="Deutschland (Deutsch)">
                                <span className="text-sm">🇩🇪</span>
                                <span>Deutschland (DE)</span>
                              </div>
                            )}
                          </td>
                          <td className="p-4 font-mono text-xs text-white/40">
                            <div>{m.slug}</div>
                            <div className="mt-1 flex items-center gap-2 text-[10px] bg-white/5 p-1 rounded inline-flex">
                              <Lock className="w-3 h-3 text-white/30" />
                              <strong className="text-white tracking-widest">{m.admin_pin}</strong>
                              <button onClick={() => handleResetPin(m.id, m.admin_pin)} className="text-[#D4AF37] hover:text-white transition-colors ml-1" title="Passwort ändern">
                                <Edit3 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-1 font-sans">
                              <a
                                href={`https://treue.marketif.de/join/${m.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title={`https://treue.marketif.de/join/${m.slug}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/20 text-[10px] font-semibold transition-colors"
                              >
                                <ExternalLink size={9} /> Join
                              </a>
                              <a
                                href={`https://treue.marketif.de/dashboard/${m.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title={`https://treue.marketif.de/dashboard/${m.slug}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 text-[10px] font-semibold transition-colors"
                              >
                                <ExternalLink size={9} /> Dash
                              </a>
                              <a
                                href={`https://treue.marketif.de/${m.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                title={`https://treue.marketif.de/${m.slug}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold transition-colors"
                              >
                                <ExternalLink size={9} /> Scan
                              </a>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-white/70">
                              {m.package_type || 'silber'}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="text-white font-bold">{merchantStats.get(m.id) || 0}</span>
                            <span className="text-white/40 text-xs"> {t.customers}</span>
                          </td>
                          {(() => {
                            const isManual = m.stripe_subscription_id === 'manual_invoice';
                            const isStripe = !!m.stripe_subscription_id && !isManual;
                            const now = Date.now();
                            const periodEndMs = m.current_period_end ? new Date(m.current_period_end).getTime() : null;
                            const isExpired = periodEndMs !== null ? periodEndMs < now : false;
                            const daysDiff = periodEndMs !== null ? Math.round(Math.abs(now - periodEndMs) / (1000 * 60 * 60 * 24)) : 0;
                            const dateFormatted = m.current_period_end ? new Date(m.current_period_end).toLocaleDateString('de-DE') : '';

                            return (
                              <>
                                <td className="p-4">
                                  <div className="flex flex-col gap-1.5 items-start">
                                    {m.is_active === false ? (
                                      <button onClick={() => toggleMerchant(m.id, false)} className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 transition-all cursor-pointer">
                                        {adminLang === 'fr' ? 'Désactivé' : 'Deaktiviert'}
                                      </button>
                                    ) : (
                                      <button onClick={() => toggleMerchant(m.id, true)} className="px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20 transition-all cursor-pointer">
                                        {adminLang === 'fr' ? 'Actif' : 'Aktiv'}
                                      </button>
                                    )}
                                    {isExpired && m.is_active !== false && (
                                      <span className="px-2 py-0.5 rounded text-[9px] font-extrabold bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1 animate-pulse">
                                        ⚠️ {t.paymentDue || 'Zahlung fällig'}
                                      </span>
                                    )}
                                    {((m.failed_login_attempts >= 5) || (m.lockout_until && new Date(m.lockout_until) > new Date())) && (
                                      <div className="flex items-center gap-1.5">
                                        <span className="px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase tracking-wide bg-red-500 text-white animate-pulse">
                                          🔒 {adminLang === 'fr' ? 'VERROUILLÉ (5x)' : 'GESPERRT (5x)'}
                                        </span>
                                        <button
                                          onClick={() => handleUnlockMerchant(m.id)}
                                          className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 border border-yellow-500/30 transition-all"
                                          title={adminLang === 'fr' ? 'Déverrouiller le compte' : 'Account entsperren'}
                                        >
                                          {adminLang === 'fr' ? 'Débloquer' : 'Entsperren'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4">
                                  <div className="flex flex-col gap-1">
                                    {isStripe ? (
                                      <>
                                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                          <CreditCard size={12} className="text-green-400" /> {t.stripeAbo || 'Stripe Abo'}
                                        </span>
                                        <span className="text-[10px] font-bold text-green-400 flex items-center gap-1">
                                          🟢 {t.statusActive || 'AKTIV'} ({adminLang === 'fr' ? 'Automatique' : 'Automatisch'})
                                        </span>
                                      </>
                                    ) : isManual ? (
                                      isExpired ? (
                                        <div className="flex flex-col gap-1">
                                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                            <FileText size={12} className="text-yellow-400" /> {t.manualInvoice || 'Manuelle Rechnung'}
                                          </span>
                                          <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-red-500/25 text-red-400 border border-red-500/40 inline-flex items-center gap-1 w-fit">
                                            ⚠️ {t.statusExpired || 'ABGELAUFEN'} ({dateFormatted})
                                          </span>
                                          <span className="text-[10px] text-red-400 font-bold">
                                            {adminLang === 'fr' ? `en retard de ${daysDiff} jours` : `fällig seit ${daysDiff} Tagen`}
                                          </span>
                                          <button
                                            onClick={() => setManualActivationMerchant(m)}
                                            className="mt-0.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#D4AF37]/20 text-[#D4AF37] hover:bg-[#D4AF37]/30 border border-[#D4AF37]/40 flex items-center gap-1 w-fit transition-all cursor-pointer"
                                          >
                                            <RefreshCw size={10} /> {t.renewNow || 'Verlängern'}
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex flex-col gap-0.5">
                                          <span className="text-xs font-bold text-white flex items-center gap-1.5">
                                            <FileText size={12} className="text-green-400" /> {t.manualInvoice || 'Manuelle Rechnung'}
                                          </span>
                                          <span className="text-[10px] font-bold text-green-400">
                                            🟢 {t.statusActive || 'AKTIV'} ({adminLang === 'fr' ? "jusqu'au" : 'bis'} {dateFormatted})
                                          </span>
                                          <span className="text-[10px] text-white/40">
                                            {adminLang === 'fr' ? `encore ${daysDiff} jours` : `noch ${daysDiff} Tage`}
                                          </span>
                                        </div>
                                      )
                                    ) : (
                                      <div className="flex flex-col gap-1">
                                        <span className="text-xs font-bold text-white/50">{t.noAbo || 'Kein Abo'}</span>
                                        <span className="text-[10px] font-bold text-white/30">
                                          ⚪ {adminLang === 'fr' ? 'Jamais payé' : 'Noch nie bezahlt'}
                                        </span>
                                        <button
                                          onClick={() => setManualActivationMerchant(m)}
                                          className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border border-blue-500/30 flex items-center gap-1 w-fit transition-all cursor-pointer mt-0.5"
                                        >
                                          <Unlock size={10} /> {adminLang === 'fr' ? 'Activer' : 'Freischalten'}
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </td>
                                <td className="p-4 text-white/50 text-xs">
                                  {new Date(m.created_at).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE')}
                                </td>
                                <td className="p-4 pr-6 text-right whitespace-nowrap min-w-[190px]">
                                  <div className="flex items-center justify-end gap-2">
                                    {m.contact_phone && (
                                      <a
                                        href={`https://wa.me/${(() => {
                                          let p = m.contact_phone.replace(/[^0-9+]/g, '');
                                          if (p.startsWith('+')) return p.substring(1);
                                          if (p.startsWith('00')) return p.substring(2);
                                          if (p.startsWith('0')) return (m.language === 'fr' ? '212' : '49') + p.substring(1);
                                          return p;
                                        })()}?text=${encodeURIComponent(
                                          isExpired
                                            ? (adminLang === 'fr'
                                                ? `Bonjour ${m.contact_name || m.name}, votre abonnement Marketif pour la carte ${m.name} est arrivé à échéance le ${dateFormatted}. Merci de nous contacter pour le renouvellement.`
                                                : `Hallo ${m.contact_name || m.name}, deine Treuekarten-Lizenz für ${m.name} bei Marketif ist am ${dateFormatted} abgelaufen. Bitte gib uns kurz Bescheid bezüglich der Verlängerung. Viele Grüße!`)
                                            : (adminLang === 'fr'
                                                ? `Bonjour ${m.contact_name || m.name}, comment pouvons-nous vous aider aujourd'hui ?`
                                                : `Hallo ${m.contact_name || m.name}, wie kann ich dir heute weiterhelfen?`)
                                        )}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        title={isExpired ? (adminLang === 'fr' ? 'Envoyer un rappel de paiement WhatsApp' : 'Zahlungserinnerung per WhatsApp senden') : (adminLang === 'fr' ? `Contacter ${m.contact_name || m.name} par WhatsApp` : `${m.contact_name || m.name} per WhatsApp kontaktieren`)}
                                        className={`p-2 rounded-lg transition-colors border shrink-0 ${isExpired ? 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/40 animate-pulse' : 'bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 border-[#25D366]/20'}`}
                                      >
                                        <MessageCircle size={14} />
                                      </a>
                                    )}
                                    {(m.contact_email || m.push_settings?.contact_email) && (
                                      <button 
                                        onClick={() => handleSendPaymentReminderEmail(m)}
                                        disabled={sendingReminderId === m.id}
                                        title={m.push_settings?.last_reminder_email_sent_at 
                                          ? `${t.lastReminderBadge || 'Erinnerung gesendet:'} ${new Date(m.push_settings.last_reminder_email_sent_at).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE')}`
                                          : (t.sendReminderEmail || 'Erinnerungs-E-Mail senden')}
                                        className={`p-2 rounded-lg transition-colors border shrink-0 ${
                                          m.push_settings?.last_reminder_email_sent_at 
                                            ? 'bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 border-purple-500/30' 
                                            : 'bg-white/5 text-white/70 hover:bg-white/10 border-white/10'
                                        }`}
                                      >
                                        <Mail size={14} className={sendingReminderId === m.id ? 'animate-pulse text-[#D4AF37]' : ''} />
                                      </button>
                                    )}
                                    <button 
                                      onClick={() => setReportMerchant(m)}
                                      title={adminLang === 'fr' ? "Rapport de performance" : "Leistungsbericht / Rapport erstellen"}
                                      className="p-2 bg-[#8097ff]/10 text-[#8097ff] hover:bg-[#8097ff]/20 rounded-lg transition-colors border border-[#8097ff]/20 shrink-0"
                                    >
                                      <BarChart3 size={14} />
                                    </button>
                                    <button 
                                      onClick={() => setInvoiceMerchant(m)}
                                      title={t.createInvoiceTooltip || "Rechnung erstellen"}
                                      className="p-2 bg-[#D4AF37]/10 text-[#D4AF37] hover:bg-[#D4AF37]/20 rounded-lg transition-colors border border-[#D4AF37]/20 shrink-0"
                                    >
                                      <FileText size={14} />
                                    </button>
                                    <button 
                                      onClick={() => setEditMerchant(m)}
                                      title="Bearbeiten"
                                      className="p-2 bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 rounded-lg transition-colors border border-yellow-500/20 shrink-0"
                                    >
                                      <Edit3 size={14} />
                                    </button>
                                    <button 
                                      onClick={() => setManualActivationMerchant(m)}
                                      title={t.manualActivationTooltip}
                                      className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors border border-blue-500/20 shrink-0"
                                    >
                                      <Unlock size={14} />
                                    </button>
                                    <button
                                      onClick={() => setConfirmDeleteMerchant(m)}
                                      title={t.deleteMerchantTooltip}
                                      className="p-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg transition-colors border border-red-500/20 shrink-0"
                                    >
                                      <Trash2 size={14} />
                                    </button>
                                  </div>
                                </td>
                              </>
                            );
                          })()}
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </>
          );
        })()}
      </div>

            {/* Recent Activity */}
            <div className="rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="p-6 border-b border-white/5 flex items-center gap-3">
                <Activity size={20} className="text-white/60" />
                <h2 className="text-lg font-bold text-white">{t.recentActivity}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.03)' }} className="text-white/50 text-xs uppercase tracking-wider">
                      <th className="p-4 font-medium">{t.time}</th>
                      <th className="p-4 font-medium">{t.customerId}</th>
                      <th className="p-4 font-medium">{t.action}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity.map((activity: any) => {
                      const merchantName = activity.customers_loyality?.merchants_loyality?.name || t.merchant;
                      const merchantColor = activity.customers_loyality?.merchants_loyality?.primary_color || '#D4AF37';
                      
                      return (
                        <tr key={activity.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-white/70 text-sm">{new Date(activity.created_at).toLocaleString('de-DE')}</td>
                          <td className="p-4">
                            <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{ background: `${merchantColor}20`, color: merchantColor, border: `1px solid ${merchantColor}40` }}>
                              {merchantName}
                            </span>
                          </td>
                          <td className="p-4">
                            {activity.type === 'earn' ? (
                              <span className="inline-flex items-center gap-1.5 text-white/70 text-xs font-medium">
                                <Coffee size={12} className="text-green-500" /> {t.gaveXStamps.split("+X")[0]} <span className="text-white font-bold">+{activity.amount} {t.stampsUpper.toLowerCase()}</span> {t.gaveXStamps.split("Stempel ")[1]}
                              </span>
                            ) : activity.type === 'correction' ? (
                              <span className="inline-flex items-center gap-1.5 text-white/70 text-xs font-medium">
                                <Activity size={12} className="text-blue-500" /> {t.correctedXStamps.split("X")[0]} <span className="text-blue-400 font-bold">{activity.amount > 0 ? '+' : ''}{activity.amount} {t.stampsUpper.toLowerCase()}</span> {t.correctedXStamps.split("Stempel ")[1]}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-white/70 text-xs font-medium">
                                <Gift size={12} style={{ color: '#D4AF37' }} /> <span className="text-[#D4AF37] font-bold">{t.redeemedReward}</span>
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {recentActivity.length === 0 && (
                      <tr><td colSpan={3} className="p-8 text-center text-white/30">{t.noActivityFound}</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <BarChart2 size={20} className="text-purple-500" />
                  <h2 className="text-lg font-bold text-white">{t.merchantGrowth}</h2>
                </div>
                <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={merchantGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                      <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ background: '#111', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '12px' }}
                        itemStyle={{ color: '#a855f7' }}
                      />
                      <Line type="monotone" dataKey="count" name={t.newPartners} stroke="#a855f7" strokeWidth={3} dot={{ r: 4, fill: '#a855f7', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Inactive Merchants */}
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <AlertTriangle size={20} className="text-red-500" />
                  <h2 className="text-lg font-bold text-white">{t.inactivePartners7Days}</h2>
                </div>
                {inactiveMerchants.length === 0 ? (
                  <p className="text-white/40 text-sm">{t.allPartnersActive}</p>
                ) : (
                  <div className="space-y-3">
                    {inactiveMerchants.map((m: any) => (
                      <div key={m.id} className="flex justify-between items-center p-4 rounded-2xl bg-black/40 border border-red-500/10">
                        <div>
                          <p className="text-sm font-bold text-white">{m.name}</p>
                          <p className="text-xs text-white/40">{t.lastActive} {m.lastActivity ? m.lastActivity.toLocaleDateString('de-DE') : t.never}</p>
                        </div>
                        <span className="px-3 py-1 bg-red-500/20 text-red-500 text-xs font-bold rounded-lg uppercase tracking-wider">{t.inactive}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-8">
              {/* Top Merchants (Activity Heatmap) */}
              <div className="p-6 rounded-3xl h-full" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-3 mb-6">
                  <Activity size={20} className="text-green-500" />
                  <h2 className="text-lg font-bold text-white">{t.activityHeatmap}</h2>
                </div>
                {topMerchants.length === 0 ? (
                  <p className="text-white/40 text-sm">{t.noActivity30Days}</p>
                ) : (
                  <div className="space-y-3">
                    {topMerchants.map((m: any, idx: number) => {
                      const maxStamps = topMerchants[0].recentStamps;
                      const pct = Math.max(10, Math.round((m.recentStamps / maxStamps) * 100));
                      return (
                        <div key={m.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden">
                          <div className="absolute inset-0 bg-green-500/10" style={{ width: `${pct}%`, transition: 'width 1s ease-out' }} />
                          <div className="relative flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <span className="text-white/30 font-mono text-xs">{idx + 1}.</span>
                              <p className="text-sm font-bold text-white">{m.name}</p>
                            </div>
                            <p className="text-sm font-bold text-green-400">+{m.recentStamps} <span className="text-[10px] text-white/30 uppercase">{t.stampsUpper}</span></p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* FINANCES TAB */}
        {activeTab === 'finances' && (
          <div className="space-y-8 animate-fade-in">
            {/* Header mit Gesamt-MRR (Erwartet) */}
            {/* Header mit Gesamt-MRR & Jahresumsatz (Stripe + Manuell/Bar) */}
            {(() => {
              const getMonthlyRate = (m: any) => {
                if (m.package_type === 'gold') return 89;
                if (m.package_type === 'custom') {
                  return m.custom_price !== null && m.custom_price !== undefined && !isNaN(Number(m.custom_price))
                    ? Number(m.custom_price)
                    : 199;
                }
                return 49; // silber
              };

              const now = new Date();

              // Aktive manuelle Händler (Barzahler/Überweisung)
              const activeManual = allMerchants.filter((m: any) => {
                const isStripe = m.stripe_subscription_id && m.stripe_subscription_id.startsWith('sub_');
                if (isStripe) return false;
                if (!m.current_period_end) return false;
                return new Date(m.current_period_end) > now && m.is_active !== false;
              });

              // Abgelaufene / fällige manuelle Händler
              const overdueManual = allMerchants.filter((m: any) => {
                const isStripe = m.stripe_subscription_id && m.stripe_subscription_id.startsWith('sub_');
                if (isStripe) return false;
                if (!m.current_period_end) return false;
                return new Date(m.current_period_end) <= now;
              });

              const manualMrr = activeManual.reduce((sum, m) => sum + getMonthlyRate(m), 0);
              const stripeMrr = (stripeMrrCents || 0) / 100;
              const totalMrr = stripeMrr + manualMrr;

              // Gekündigte Stripe-Abos
              const cancelingStripeCount = stripeSubsList.filter(s => s.is_canceling).length;

              // Jahresumsatz:
              // 1. Stripe bezahlt
              const stripeAnnual = financesData.reduce((acc, curr) => acc + (curr.amount_paid || 0), 0) / 100;

              // 2. Manuell bezahlt im Jahr financesYear
              let manualAnnual = 0;
              let manualPaidMerchantsCount = 0;

              allMerchants.forEach((m: any) => {
                const isStripe = m.stripe_subscription_id && m.stripe_subscription_id.startsWith('sub_');
                if (isStripe) return; // Stripe-Kunden werden aus Stripe-Invoices gerechnet

                if (!m.current_period_end) return;
                const end = new Date(m.current_period_end);
                const created = m.created_at ? new Date(m.created_at) : end;

                const yearStart = new Date(`${financesYear}-01-01T00:00:00Z`);
                const yearEnd = new Date(`${financesYear}-12-31T23:59:59Z`);

                const effStart = created > yearStart ? created : yearStart;
                const effEnd = end < yearEnd ? end : yearEnd;

                if (effEnd > effStart) {
                  const diffMs = effEnd.getTime() - effStart.getTime();
                  const diffMonths = Math.max(1, Math.round(diffMs / (30.44 * 24 * 60 * 60 * 1000)));
                  let mTotal = diffMonths * getMonthlyRate(m);

                  if (m.push_settings?.setup_fee_paid && created.getFullYear() === financesYear) {
                    mTotal += (m.setup_price ?? 299);
                  }

                  manualAnnual += mTotal;
                  manualPaidMerchantsCount++;
                }
              });

              const totalAnnual = stripeAnnual + manualAnnual;

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: Gesamt-MRR */}
                  <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-500/10 rounded-2xl border border-green-500/20">
                          <Activity size={22} className="text-green-500" />
                        </div>
                        <div>
                          <h2 className="text-white/60 font-medium text-sm">{t.totalMRRTitle}</h2>
                          <p className="text-[11px] text-white/40">{t.totalMRRDesc}</p>
                        </div>
                      </div>
                      {stripeDiscountedCount > 0 && (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          {stripeDiscountedCount} {t.withCoupon}
                        </span>
                      )}
                    </div>

                    {financesLoading || stripeMrrCents === null ? (
                      <div className="h-10 flex items-center"><RefreshCw size={24} className="animate-spin text-white/30" /></div>
                    ) : (
                      <div>
                        <div className="flex items-baseline gap-2">
                          <p className="text-4xl font-black text-white">{totalMrr.toFixed(2)}€</p>
                          <span className="text-xs text-white/40 font-medium">/ Monat</span>
                        </div>

                        {/* Saubere, aggregierte Übersicht — skalierbar für beliebig viele Kunden */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/5 text-xs text-white/60">
                          <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/5">
                            <span className={`w-2 h-2 rounded-full ${stripeSubsCount > 0 ? 'bg-green-400' : 'bg-white/20'}`}></span>
                            <div>
                              <span className="font-semibold text-white">{t.stripeMRRLabel}:</span> {stripeMrr.toFixed(2)}€
                              <span className="text-white/40 text-[11px] block">
                                {stripeSubsCount} {t.activeLabel}{cancelingStripeCount > 0 ? ` · ${cancelingStripeCount} ${t.cancelingLabel}` : ''}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/5">
                            <span className={`w-2 h-2 rounded-full ${activeManual.length > 0 ? 'bg-amber-400' : 'bg-white/20'}`}></span>
                            <div>
                              <span className="font-semibold text-white">{t.manualMRRLabel}:</span> {manualMrr.toFixed(2)}€
                              <span className="text-white/40 text-[11px] block">
                                {activeManual.length} {t.activeLabel}{overdueManual.length > 0 ? ` · ${overdueManual.length} ${t.overdueLabel}` : ''}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card 2: Bezahlter Jahresumsatz */}
                  <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="p-3 rounded-2xl" style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}>
                        <DollarSign size={22} style={{ color: '#D4AF37' }} />
                      </div>
                      <div>
                        <h2 className="text-white/60 font-medium text-sm">{t.totalAnnualRevenueTitle} ({financesYear})</h2>
                        <p className="text-[11px] text-white/40">{t.totalAnnualRevenueDesc}</p>
                      </div>
                    </div>

                    {financesLoading ? (
                      <div className="h-10 flex items-center"><RefreshCw size={24} className="animate-spin text-white/30" /></div>
                    ) : (
                      <div>
                        <div className="flex items-baseline gap-2">
                          <p className="text-4xl font-black text-white">{totalAnnual.toFixed(2)}€</p>
                        </div>

                        {/* Aufschlüsselung Stripe vs Manuell */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4 pt-3 border-t border-white/5 text-xs text-white/60">
                          <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/5">
                            <span className="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
                            <div>
                              <span className="font-semibold text-white">{t.stripeMRRLabel}:</span> {stripeAnnual.toFixed(2)}€
                              <span className="text-white/40 text-[11px] block">
                                {financesData.length} {t.invoicesCountLabel}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/5">
                            <span className="w-2 h-2 rounded-full bg-white/40"></span>
                            <div>
                              <span className="font-semibold text-white">{t.manualMRRLabel}:</span> {manualAnnual.toFixed(2)}€
                              <span className="text-white/40 text-[11px] block">
                                {manualPaidMerchantsCount} {t.merchantsCountLabel}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Manual Invoices & Cash Payments Card */}
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                      <FileText size={20} />
                    </div>
                    <h2 className="text-lg font-bold text-white">{t.manualInvoicesTitle}</h2>
                  </div>
                  <p className="text-xs text-white/50 mt-1.5 sm:ml-11">
                    {t.manualInvoicesDesc}
                  </p>
                </div>

                {/* Quick Generate Action */}
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <select
                    value={manualInvoiceMerchantId}
                    onChange={(e) => setManualInvoiceMerchantId(e.target.value)}
                    className="flex-1 sm:flex-initial bg-[#111111] border border-white/10 rounded-xl px-4 py-2.5 text-white outline-none focus:border-[#D4AF37] transition-all text-sm"
                  >
                    <option value="" className="bg-[#111111] text-white/50">{t.selectMerchant}</option>
                    {allMerchants.map((m: any) => (
                      <option key={m.id} value={m.id} className="bg-[#111111] text-white">
                        {m.language === 'fr' ? '🇲🇦 [FR]' : '🇩🇪 [DE]'} {m.name} ({m.package_type?.toUpperCase() || 'SILBER'})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => {
                      const selected = allMerchants.find((m: any) => m.id === manualInvoiceMerchantId);
                      if (selected) {
                        setInvoiceMerchant(selected);
                      } else {
                        showToast(t.selectMerchant, 'error');
                      }
                    }}
                    disabled={!manualInvoiceMerchantId}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] hover:bg-[#b0922e] text-black font-bold text-sm rounded-xl transition-all disabled:opacity-40 disabled:hover:bg-[#D4AF37]"
                  >
                    <FileText size={16} />
                    {t.createInvoiceBtn}
                  </button>
                </div>
              </div>

              {/* Quick list of merchants with manual billing or inactive Stripe */}
              {(() => {
                const manualMerchants = allMerchants.filter((m: any) => m.stripe_subscription_id === 'manual_invoice' || !m.stripe_subscription_id);
                if (manualMerchants.length === 0) return null;

                return (
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <p className="text-xs font-bold uppercase tracking-wider text-white/40 mb-3">
                      {t.manualBillingMerchants}:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {manualMerchants.map((m: any) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-[#D4AF37]/30 transition-all flex items-center justify-between gap-3 group"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white truncate">{m.name}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/60 font-mono">
                                {m.language === 'fr' ? '🇲🇦 FR' : '🇩🇪 DE'}
                              </span>
                            </div>
                            <p className="text-xs text-white/40 mt-0.5 truncate">
                              {m.package_type?.toUpperCase() || 'SILBER'} · {m.stripe_subscription_id === 'manual_invoice' ? t.manualInvoice : t.noAbo}
                            </p>
                          </div>
                          <button
                            onClick={() => setInvoiceMerchant(m)}
                            className="px-3 py-1.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black font-bold text-xs rounded-lg transition-all shrink-0 flex items-center gap-1.5 border border-[#D4AF37]/20"
                            title={t.createInvoiceTooltip}
                          >
                            <FileText size={12} />
                            {t.invoiceBadge}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Manuelle Rechnungen (Archiv) */}
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl border border-[#D4AF37]/20">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      {t.manualInvoicesArchive || 'Manuelle Rechnungen (Archiv)'}
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-[#D4AF37] font-semibold">
                        {archivedInvoices.length}
                      </span>
                    </h2>
                    <p className="text-xs text-white/50">
                      {t.manualInvoicesArchiveDesc || 'Alle bisher erstellten Rechnungen für Barzahler und Überweisungen im Überblick.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={fetchArchivedInvoices}
                  disabled={archivedInvoicesLoading}
                  className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold rounded-xl border border-white/10 transition-colors flex items-center gap-2"
                >
                  <RefreshCw size={14} className={archivedInvoicesLoading ? 'animate-spin text-[#D4AF37]' : ''} />
                  <span>{adminLang === 'fr' ? 'Actualiser' : 'Aktualisieren'}</span>
                </button>
              </div>

              {archivedInvoicesLoading ? (
                <div className="py-12 text-center text-white/40 text-sm">
                  <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-[#D4AF37]" />
                  {adminLang === 'fr' ? 'Chargement des archives...' : 'Lade Rechnungsarchiv...'}
                </div>
              ) : archivedInvoices.length === 0 ? (
                <div className="py-10 text-center text-white/40 text-xs bg-white/[0.01] rounded-2xl border border-white/5 p-6">
                  <FileText size={28} className="mx-auto mb-2 text-white/20" />
                  {t.noArchivedInvoices || 'Noch keine archivierten Rechnungen vorhanden. Erstelle eine Rechnung oben, um sie hier automatisch zu archivieren.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-xs font-semibold text-white/40">
                        <th className="py-3 px-4">{t.invoiceNumberCol || 'Rechnungs-Nr.'}</th>
                        <th className="py-3 px-4">{t.invoiceDateCol || 'Datum'} / {t.invoiceDueDateCol || 'Fälligkeit'}</th>
                        <th className="py-3 px-4">{t.invoiceMerchantCol || 'Händler'}</th>
                        <th className="py-3 px-4">{t.invoiceAmountCol || 'Betrag'}</th>
                        <th className="py-3 px-4">{t.invoicePaymentCol || 'Zahlungsart'}</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">{t.invoiceActionsCol || 'Aktionen'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm">
                      {archivedInvoices.map((inv: any) => {
                        const matchingMerchant = allMerchants.find((m: any) => m.id === inv.merchantId) || {
                          id: inv.merchantId,
                          name: inv.merchantName,
                          slug: inv.merchantSlug,
                          language: inv.merchantLanguage,
                          contact_phone: inv.merchantContactPhone || inv.customerPhone,
                          contact_email: inv.merchantContactEmail || inv.customerEmail,
                          address: inv.merchantAddress || inv.customerAddress,
                        };

                        const currSymbol = inv.currency === 'MAD' ? 'MAD' : '€';
                        const totalFormatted = `${Number(inv.total || 0).toFixed(2)} ${currSymbol}`;
                        const formattedDate = inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE') : '-';
                        const formattedDueDate = inv.dueDate ? new Date(inv.dueDate).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE') : '-';

                        const paymentLabel = inv.paymentMethod === 'transfer' 
                          ? (adminLang === 'fr' ? 'Virement' : 'Überweisung') 
                          : inv.paymentMethod === 'cash' 
                          ? (adminLang === 'fr' ? 'Espèces' : 'Barzahlung') 
                          : (adminLang === 'fr' ? 'Carte' : 'Kartenzahlung');

                        const handleWhatsAppClick = () => {
                          let phone = (inv.customerPhone || matchingMerchant?.contact_phone || '').replace(/[^0-9+]/g, '');
                          if (phone.startsWith('+')) phone = phone.substring(1);
                          else if (phone.startsWith('00')) phone = phone.substring(2);
                          else if (phone.startsWith('0')) phone = (inv.invoiceLang === 'fr' ? '212' : '49') + phone.substring(1);

                          const greeting = inv.customerContactName 
                            ? (inv.invoiceLang === 'fr' ? `Bonjour ${inv.customerContactName}` : `Hallo ${inv.customerContactName}`)
                            : (inv.invoiceLang === 'fr' ? `Bonjour` : `Hallo`);

                          const statusLine = inv.paymentStatus === 'paid'
                            ? (inv.paymentMethod === 'cash' 
                                ? (adminLang === 'fr' ? '✅ *Statut :* Payée en espèces (Quittance)' : '✅ *Status :* Bezahlt (Barquittung)')
                                : (adminLang === 'fr' ? '✅ *Statut :* Payée' : '✅ *Status :* Bezahlt'))
                            : (adminLang === 'fr' ? `⏳ *Statut :* En attente (Échéance: ${formattedDueDate})` : `⏳ *Status :* Offen (Fällig bis: ${formattedDueDate})`);

                          const vzLine = inv.paymentStatus !== 'paid' && inv.paymentMethod === 'transfer'
                            ? (adminLang === 'fr' ? `\n📌 *Référence virement :* ${inv.invoiceNumber}` : `\n📌 *Verwendungszweck :* ${inv.invoiceNumber}`)
                            : '';

                          const text = inv.invoiceLang === 'fr'
                            ? `${greeting},\n\nVoici le récapitulatif de votre facture pour ${inv.period || 'Marketif Loyalty'} :\n\n📄 *N° Facture :* ${inv.invoiceNumber}\n💰 *Montant Total :* ${totalFormatted}\n📅 *Date :* ${formattedDate}\n💳 *Mode de paiement :* ${paymentLabel}\n${statusLine}${vzLine}\n\nMerci pour votre confiance !\n_Marketif Support_`
                            : `${greeting},\n\nhier ist die Abrechnung für ${inv.period || 'Marketif Loyalty'} von Marketif:\n\n📄 *Rechnungs-Nr.:* ${inv.invoiceNumber}\n💰 *Gesamtbetrag:* ${totalFormatted}\n📅 *Rechnungsdatum:* ${formattedDate}\n💳 *Zahlungsart:* ${paymentLabel}\n${statusLine}${vzLine}\n\nVielen Dank für die partnerschaftliche Zusammenarbeit!\n_Marketif Support_`;

                          if (!phone) {
                            showToast(adminLang === 'fr' ? 'Aucun numéro de téléphone' : 'Keine Telefonnummer vorhanden', 'error');
                            return;
                          }
                          window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
                        };

                        return (
                          <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-[#D4AF37] text-xs">
                              {inv.invoiceNumber}
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-white text-xs">{formattedDate}</div>
                              <div className="text-white/40 text-[11px] mt-0.5">Fällig: {formattedDueDate}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="text-white font-medium text-xs">{inv.merchantName || inv.customerName}</div>
                              <div className="text-white/40 text-[11px]">{inv.period}</div>
                            </td>
                            <td className="py-3 px-4 font-bold text-white text-xs">
                              {totalFormatted}
                            </td>
                            <td className="py-3 px-4">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/70 text-[11px]">
                                {paymentLabel}
                              </span>
                            </td>
                            <td className="py-3 px-4">
                              {inv.paymentStatus === 'paid' ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                  {adminLang === 'fr' ? 'Payée' : 'Bezahlt'}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-bold text-[11px]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                                  {adminLang === 'fr' ? 'En attente' : 'Offen'}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={async () => {
                                    const isCurrentlyPaid = inv.paymentStatus === 'paid';
                                    const newStatus = isCurrentlyPaid ? 'pending' : 'paid';
                                    const updatedInvoice = {
                                      ...inv,
                                      paymentStatus: newStatus,
                                      paidAt: newStatus === 'paid' ? new Date().toISOString().split('T')[0] : null,
                                    };
                                    try {
                                      const token = typeof window !== 'undefined' ? (localStorage.getItem('admin_auth') || '2025') : '2025';
                                      const res = await fetch('/api/admin/manual-invoice', {
                                        method: 'POST',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'Authorization': `Bearer ${token}`,
                                        },
                                        body: JSON.stringify({
                                          merchantId: inv.merchantId,
                                          invoice: updatedInvoice,
                                          password: '2025',
                                        }),
                                      });
                                      if (res.ok) {
                                        setArchivedInvoices(prev => prev.map(item => item.id === inv.id ? updatedInvoice : item));
                                        showToast(
                                          newStatus === 'paid'
                                            ? (adminLang === 'fr' ? 'Facture marquée comme payée !' : 'Rechnung als bezahlt markiert!')
                                            : (adminLang === 'fr' ? 'Facture marquée comme en attente' : 'Rechnung als offen markiert'),
                                          'success'
                                        );
                                      } else {
                                        showToast('Fehler beim Aktualisieren', 'error');
                                      }
                                    } catch {
                                      showToast('Fehler beim Aktualisieren des Status', 'error');
                                    }
                                  }}
                                  className={`p-1.5 rounded-lg transition-all ${
                                    inv.paymentStatus === 'paid'
                                      ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white'
                                      : 'bg-white/5 text-white/40 hover:bg-emerald-500/20 hover:text-emerald-400'
                                  }`}
                                  title={inv.paymentStatus === 'paid'
                                    ? (adminLang === 'fr' ? 'Déjà payée (Cliquer pour repasser en attente)' : 'Bereits bezahlt (Klicken für Status Offen)')
                                    : (adminLang === 'fr' ? 'Marquer comme payée' : 'Als bezahlt markieren')}
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  onClick={() => setEditingArchivedInvoice({ merchant: matchingMerchant, invoice: inv })}
                                  className="px-3 py-1.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37] text-[#D4AF37] hover:text-black font-semibold text-xs rounded-lg transition-all flex items-center gap-1 border border-[#D4AF37]/20"
                                  title={t.viewPrintInvoice || 'Ansehen / Drucken'}
                                >
                                  <FileText size={13} />
                                  <span>{t.viewPrintInvoice || 'Öffnen'}</span>
                                </button>
                                <button
                                  onClick={handleWhatsAppClick}
                                  className="p-1.5 bg-[#25D366]/20 hover:bg-[#25D366] text-[#25D366] hover:text-white rounded-lg transition-all"
                                  title="WhatsApp"
                                >
                                  <MessageCircle size={14} />
                                </button>
                                <button
                                  onClick={async () => {
                                    const email = inv.customerEmail || matchingMerchant?.contact_email;
                                    if (!email || !email.includes('@')) {
                                      showToast(adminLang === 'fr' ? 'Aucune adresse e-mail pour cette facture' : 'Keine E-Mail-Adresse für diese Rechnung vorhanden', 'error');
                                      return;
                                    }
                                    try {
                                      showToast(adminLang === 'fr' ? 'Envoi en cours...' : 'Sende Rechnung per E-Mail...', 'success');
                                      const token = typeof window !== 'undefined' ? (localStorage.getItem('admin_auth') || '2025') : '2025';
                                      const res = await fetch('/api/admin/send-invoice-email', {
                                        method: 'POST',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'Authorization': `Bearer ${token}`,
                                        },
                                        body: JSON.stringify({
                                          merchantId: inv.merchantId,
                                          invoice: inv,
                                          recipientEmail: email,
                                          password: '2025',
                                        }),
                                      });
                                      const data = await res.json();
                                      if (res.ok && data.success) {
                                        showToast(adminLang === 'fr' ? 'Facture envoyée par e-mail avec succès !' : 'Rechnung erfolgreich per E-Mail versendet!', 'success');
                                      } else {
                                        showToast(data.error || 'Fehler beim Senden', 'error');
                                      }
                                    } catch {
                                      showToast('Fehler beim Senden', 'error');
                                    }
                                  }}
                                  className="p-1.5 bg-blue-500/15 hover:bg-blue-500 text-blue-400 hover:text-white rounded-lg transition-all"
                                  title={adminLang === 'fr' ? 'Envoyer la facture par E-Mail' : 'Rechnung per E-Mail senden'}
                                >
                                  <Mail size={14} />
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      showToast(adminLang === 'fr' ? 'Téléchargement du PDF...' : 'Lade PDF herunter...', 'success');
                                      const token = typeof window !== 'undefined' ? (localStorage.getItem('admin_auth') || '2025') : '2025';
                                      const res = await fetch('/api/admin/invoice-pdf', {
                                        method: 'POST',
                                        headers: {
                                          'Content-Type': 'application/json',
                                          'Authorization': `Bearer ${token}`,
                                        },
                                        body: JSON.stringify({
                                          invoice: inv,
                                          password: '2025',
                                        }),
                                      });
                                      if (!res.ok) throw new Error('PDF failed');
                                      const blob = await res.blob();
                                      const url = window.URL.createObjectURL(blob);
                                      const a = document.createElement('a');
                                      a.href = url;
                                      const safeInvNum = (inv.invoiceNumber || 'Rechnung').replace(/[^a-zA-Z0-9_-]/g, '_');
                                      a.download = `${inv.invoiceLang === 'fr' ? 'Facture' : 'Rechnung'}_${safeInvNum}.pdf`;
                                      document.body.appendChild(a);
                                      a.click();
                                      window.URL.revokeObjectURL(url);
                                      document.body.removeChild(a);
                                    } catch {
                                      showToast('Fehler beim Herunterladen des PDFs', 'error');
                                    }
                                  }}
                                  className="p-1.5 bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-white rounded-lg transition-all"
                                  title={adminLang === 'fr' ? 'Télécharger la facture PDF' : 'PDF-Rechnung herunterladen'}
                                >
                                  <Download size={14} />
                                </button>
                                <button
                                  onClick={() => handleDeleteArchivedInvoice(inv.merchantId, inv.id)}
                                  className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-all"
                                  title={t.delete || 'Löschen'}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-white/60" />
                  <h2 className="text-lg font-bold text-white">{t.stripeInvoices}</h2>
                </div>
                
                <div className="flex items-center gap-3">
                  <select 
                    value={financesYear}
                    onChange={(e) => setFinancesYear(Number(e.target.value))}
                    className="bg-[#111111] border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-[#D4AF37] transition-all text-sm appearance-none"
                  >
                    <option className="bg-[#111111] text-white" value={2026}>2026</option>
                    <option className="bg-[#111111] text-white" value={2027}>2027</option>
                    <option className="bg-[#111111] text-white" value={2028}>2028</option>
                  </select>

                  <button 
                    onClick={() => {
                      if (financesData.length === 0) return;
                      const dateLocale = adminLang === 'fr' ? 'fr-FR' : 'de-DE';
                      const csvRows = [
                        adminLang === 'fr'
                          ? ['Date', 'ID Facture', 'Client', 'E-Mail', 'Montant']
                          : ['Datum', 'Rechnungs-ID', 'Kunde', 'E-Mail', 'Betrag']
                      ];
                      financesData.forEach(inv => {
                        csvRows.push([
                          new Date(inv.created * 1000).toLocaleDateString(dateLocale),
                          inv.id,
                          inv.customer_name || '-',
                          inv.customer_email || '-',
                          (inv.amount_paid / 100).toFixed(2)
                        ]);
                      });
                      const csvContent = "data:text/csv;charset=utf-8," + csvRows.map(e => e.join(";")).join("\n");
                      const encodedUri = encodeURI(csvContent);
                      const link = document.createElement("a");
                      link.setAttribute("href", encodedUri);
                      link.setAttribute("download", `marketif_finanzen_${financesYear}.csv`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    }}
                    disabled={financesData.length === 0 || financesLoading}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all disabled:opacity-50"
                  >
                    <Download size={16} /> {t.csvDownload}
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.03)' }} className="text-white/50 text-xs uppercase tracking-wider">
                      <th className="p-4 font-medium">{t.date}</th>
                      <th className="p-4 font-medium">{t.customerEmail}</th>
                      <th className="p-4 font-medium">{t.amount}</th>
                      <th className="p-4 font-medium text-right">{t.actionCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financesLoading ? (
                      <tr><td colSpan={4} className="p-8 text-center text-white/30"><RefreshCw size={24} className="animate-spin mx-auto" /></td></tr>
                    ) : financesData.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-white/30">{t.noPaymentsFound}</td></tr>
                    ) : (
                      financesData.map((inv: any) => (
                        <tr key={inv.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-white/70 text-sm">{new Date(inv.created * 1000).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE')}</td>
                          <td className="p-4">
                            <p className="text-sm font-bold text-white">{inv.customer_name || t.unknown}</p>
                            <p className="text-xs text-white/40">{inv.customer_email || '-'}</p>
                          </td>
                          <td className="p-4">
                            <span className="text-green-400 font-bold">{(inv.amount_paid / 100).toFixed(2)} {inv.currency.toUpperCase()}</span>
                          </td>
                          <td className="p-4 text-right">
                            {inv.invoice_pdf && (
                              <a href={inv.invoice_pdf} target="_blank" rel="noopener noreferrer" className="text-xs text-[#D4AF37] hover:underline">
                                {t.viewPdf}
                              </a>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Failed Invoices Section */}
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              <div className="flex items-center gap-3 mb-6">
                <AlertTriangle size={20} className="text-red-500" />
                <h2 className="text-lg font-bold text-red-500">{t.failedPaymentsTitle}</h2>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr style={{ background: 'rgba(239, 68, 68, 0.1)' }} className="text-red-400/80 text-xs uppercase tracking-wider">
                      <th className="p-4 font-medium">{t.date}</th>
                      <th className="p-4 font-medium">{t.customerEmail}</th>
                      <th className="p-4 font-medium">{t.amount}</th>
                      <th className="p-4 font-medium text-right">{t.failedAttempts}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {financesLoading ? (
                      <tr><td colSpan={4} className="p-8 text-center text-red-500/50"><RefreshCw size={24} className="animate-spin mx-auto" /></td></tr>
                    ) : failedFinancesData.length === 0 ? (
                      <tr><td colSpan={4} className="p-8 text-center text-red-500/50">{t.noFailedPaymentsFound}</td></tr>
                    ) : (
                      failedFinancesData.map((inv: any) => (
                        <tr key={inv.id} className="border-b border-red-500/10 last:border-0 hover:bg-red-500/5 transition-colors">
                          <td className="p-4 text-red-400/70 text-sm">{new Date(inv.created * 1000).toLocaleDateString(adminLang === 'fr' ? 'fr-FR' : 'de-DE')}</td>
                          <td className="p-4">
                            <p className="text-sm font-bold text-red-400">{inv.customer_name || t.unknown}</p>
                            <p className="text-xs text-red-400/60">{inv.customer_email || '-'}</p>
                          </td>
                          <td className="p-4">
                            <span className="text-red-500 font-bold">{(inv.amount_due / 100).toFixed(2)} {inv.currency.toUpperCase()}</span>
                          </td>
                          <td className="p-4 text-right">
                            <span className="bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-xs font-bold">
                              {inv.attempt_count} {t.attempts}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    )}
  </div>

      
      {/* Toast Notification */}
      {toast && (
        <div
          className={"fixed top-6 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-2xl z-[100] animate-fade-in flex items-center gap-3 " + (toast.type === 'success' ? 'bg-[#D4AF37] text-black' : 'bg-red-500 text-white')}
        >
          <span className="font-bold text-sm">{toast.message}</span>
        </div>
      )}

      {/* Reset PIN Modal */}
      {resetPinData && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-[#111] border border-white/10 p-6 rounded-2xl w-full max-w-sm">
            <h3 className="text-xl font-bold text-white mb-2">{t.enterNewPin || 'Neues 4-stelliges Passwort (PIN) eingeben:'}</h3>
            <p className="text-sm text-white/50 mb-4">{t.currentPin || 'Aktueller PIN'}: {resetPinData.currentPin}</p>
            <input
              type="text"
              maxLength={4}
              inputMode="numeric"
              className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white font-mono tracking-widest text-center outline-none focus:border-[#D4AF37] transition-all mb-4"
              value={resetPinValue}
              onChange={e => setResetPinValue(e.target.value.replace(/\D/g, ''))}
              placeholder="1234"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setResetPinData(null); setResetPinValue(''); }}
                className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-white/70 font-medium transition-all"
              >
                {t.cancel || 'Abbrechen'}
              </button>
              <button
                onClick={async () => {
                  if (resetPinValue.length !== 4) return;
                  try {
                    const response = await fetch('/api/admin/reset-pin', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('admin_auth')}` },
                      body: JSON.stringify({ password: '2025', merchantId: resetPinData.merchantId, newPin: resetPinValue })
                    });
                    const data = await response.json();
                    if (data.success) {
                      showToast(t.passwordChangedSuccess || 'Passwort erfolgreich geändert!', 'success');
                      fetchData();
                      setResetPinData(null);
                      setResetPinValue('');
                    } else {
                      showToast((t.errorGeneric || 'Fehler: ') + data.error, 'error');
                    }
                  } catch (e: any) {
                    showToast((t.systemError || 'Systemfehler: ') + e.message, 'error');
                  }
                }}
                disabled={resetPinValue.length !== 4}
                className="flex-1 py-3 bg-[#D4AF37] hover:bg-[#b0922e] text-black rounded-xl font-bold transition-all disabled:opacity-50"
              >
                {t.ok || 'OK'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.8)' }}
          onClick={() => !deleting && setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm p-6 rounded-3xl space-y-4"
            style={{ background: '#111', border: '1px solid rgba(255,255,255,0.08)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-500/10 rounded-2xl border border-red-500/20">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <h3 className="text-white font-bold text-lg">{t.deleteCustomerTitle}</h3>
            </div>
            <p className="text-white/60 text-sm">
              {t.deleteCustomerDesc1}{' '}
              <span className="font-mono text-white/80 bg-white/5 px-1 rounded">
                {confirmDelete.wallet_object_id?.substring(0, 12)}...
              </span>{' '}
              {t.deleteCustomerDesc2}
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setConfirmDelete(null)}
                disabled={deleting}
                className="flex-1 py-3 rounded-2xl border border-white/10 text-white/60 hover:bg-white/5 transition-colors text-sm font-medium"
              >{t.cancel}</button>
              <button
                onClick={() => deleteCustomer(confirmDelete)}
                disabled={deleting}
                className="flex-1 py-3 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {deleting ? <RefreshCw size={16} className="animate-spin" /> : <Trash2 size={16} />}
                Löschen
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Manual Activation Modal */}
      {manualActivationMerchant && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-8 max-w-md w-full">
            <h3 className="text-xl font-bold text-white mb-2">{t.manualActivationTitle2}</h3>
            <p className="text-white/60 text-sm mb-6">
              {t.manualActivationDesc1} <strong className="text-white">{manualActivationMerchant.name}</strong> {t.manualActivationDesc2}
            </p>

            {(() => {
              const now = new Date();
              const existingEnd = manualActivationMerchant.current_period_end ? new Date(manualActivationMerchant.current_period_end) : null;
              const addMonths = parseInt(manualMonths || '1', 10);
              
              let newEnd = new Date(now);
              let statusType: 'overdue' | 'early' | 'fresh' = 'fresh';
              let diffDays = 0;

              if (existingEnd) {
                const candidate = new Date(existingEnd);
                candidate.setMonth(candidate.getMonth() + addMonths);

                if (candidate > now) {
                  newEnd = candidate;
                  if (existingEnd <= now) {
                    statusType = 'overdue';
                    diffDays = Math.max(1, Math.floor((now.getTime() - existingEnd.getTime()) / (24 * 60 * 60 * 1000)));
                  } else {
                    statusType = 'early';
                    diffDays = Math.max(1, Math.ceil((existingEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)));
                  }
                } else {
                  newEnd.setMonth(newEnd.getMonth() + addMonths);
                  statusType = 'fresh';
                }
              } else {
                newEnd.setMonth(newEnd.getMonth() + addMonths);
                statusType = 'fresh';
              }

              return (
                <div className="space-y-4 mb-8">
                  <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">{t.activationDuration}</label>
                    <select 
                      value={manualMonths}
                      onChange={(e) => setManualMonths(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option className="bg-[#111111] text-white" value="1">{t.month1}</option>
                      <option className="bg-[#111111] text-white" value="3">{t.month3}</option>
                      <option className="bg-[#111111] text-white" value="6">{t.month6}</option>
                      <option className="bg-[#111111] text-white" value="12">{t.year1}</option>
                      <option className="bg-[#111111] text-white" value="24">{t.year2}</option>
                      <option className="bg-[#111111] text-white" value="120">{t.lifetime}</option>
                    </select>
                  </div>

                  {/* Live Date Preview Box */}
                  <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                    {existingEnd && (
                      <div className="flex justify-between items-center text-white/50">
                        <span>{t.currentDueDate}</span>
                        <span className="font-mono font-medium text-white">
                          {existingEnd.toLocaleDateString('de-DE')}
                          {statusType === 'overdue' && (
                            <span className="ml-1.5 text-red-400 font-sans">({t.overdueSince} {diffDays} Tagen)</span>
                          )}
                          {statusType === 'early' && (
                            <span className="ml-1.5 text-green-400 font-sans">({t.activeRemaining} {diffDays} Tagen)</span>
                          )}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center pt-2 border-t border-white/5">
                      <span className="font-bold text-white/80">{t.newCalculatedDueDate}</span>
                      <span className="font-mono font-bold text-[#D4AF37] text-sm">
                        {newEnd.toLocaleDateString('de-DE')}
                      </span>
                    </div>

                    <p className="text-[11px] pt-1 text-white/40 leading-relaxed">
                      {statusType === 'overdue' && (
                        <span className="text-amber-400/90 font-medium flex items-center gap-1">
                          ✓ {t.noFreeDaysOverdue}
                        </span>
                      )}
                      {statusType === 'early' && (
                        <span className="text-green-400/90 font-medium flex items-center gap-1">
                          ✓ {t.noLostDaysEarly}
                        </span>
                      )}
                      {statusType === 'fresh' && (
                        <span className="text-white/50">
                          {t.startsFromToday}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-4">
              <button
                onClick={() => setManualActivationMerchant(null)}
                className="flex-1 py-3 text-white/60 font-medium hover:text-white transition-colors"
                disabled={manualActivating}
              >{t.cancel}</button>
              <button
                onClick={handleManualActivation}
                disabled={manualActivating}
                className="flex-1 py-3 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                {manualActivating ? t.pleaseWait : t.activateBtn}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Merchant Modal */}
      {editMerchant && (
        <div className="fixed inset-0 bg-black/80 flex items-start justify-center p-4 z-50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-8 max-w-md w-full my-8">
            <h3 className="text-xl font-bold text-white mb-4">
              {adminLang === 'fr' ? 'Modifier le commerçant' : 'Händler bearbeiten'}
            </h3>

            {/* Händler-Links Schnellzugriff */}
            {editMerchant.slug && (
              <div className="mb-5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 text-xs">
                <p className="text-white/50 text-[10px] uppercase tracking-widest font-bold">
                  {adminLang === 'fr' ? 'Liens du commerçant' : 'Händler-Links'}
                </p>
                {[
                  { label: adminLang === 'fr' ? "Lien d'adhésion (Join)" : 'Join-Link', url: `https://treue.marketif.de/join/${editMerchant.slug}` },
                  { label: adminLang === 'fr' ? 'Tableau de bord' : 'Dashboard', url: `https://treue.marketif.de/dashboard/${editMerchant.slug}` },
                  { label: 'Scanner', url: `https://treue.marketif.de/${editMerchant.slug}` },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-2 bg-black/40 px-2.5 py-1.5 rounded-lg border border-white/5">
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] text-white/40 block">{item.label}</span>
                      <a href={item.url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline truncate block text-[11px] font-mono">
                        {item.url}
                      </a>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => copyMerchantLink(item.url, item.label)}
                        className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                        title={adminLang === 'fr' ? `Copier ${item.label}` : `${item.label} kopieren`}
                      >
                        <Copy size={12} />
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
                        title={adminLang === 'fr' ? `Ouvrir ${item.label}` : `${item.label} öffnen`}
                      >
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">
                  {adminLang === 'fr' ? "Nom de l'entreprise" : 'Firmenname'}
                </label>
                <input
                  type="text"
                  value={editMerchantName}
                  onChange={e => setEditMerchantName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">
                  {adminLang === 'fr' ? 'Couleur principale (HEX)' : 'Hauptfarbe (HEX)'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={editMerchantColor}
                    onChange={e => setEditMerchantColor(e.target.value)}
                    className="w-12 h-12 rounded-xl bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={editMerchantColor}
                    onChange={e => setEditMerchantColor(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.contactPerson || 'Ansprechpartner / Inhaber'}</label>
                <input
                  type="text"
                  value={editMerchantContactName}
                  onChange={e => setEditMerchantContactName(e.target.value)}
                  placeholder={t.contactPersonPlaceholder || 'z.B. Max Mustermann'}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.contactPhone || 'Telefon / WhatsApp'}</label>
                  <input
                    type="tel"
                    value={editMerchantContactPhone}
                    onChange={e => setEditMerchantContactPhone(e.target.value)}
                    placeholder={t.contactPhonePlaceholder || 'z.B. +49 176 12345678'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.contactEmail || 'E-Mail'}</label>
                  <input
                    type="email"
                    value={editMerchantContactEmail}
                    onChange={e => setEditMerchantContactEmail(e.target.value)}
                    placeholder={t.contactEmailPlaceholder || 'z.B. info@geschaeft.de'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.storeAddress || 'Anschrift des Ladens (Für Wallet & Rechnung)'}</label>
                <input
                  type="text"
                  value={editMerchantAddress}
                  onChange={e => setEditMerchantAddress(e.target.value)}
                  placeholder={t.storeAddressPlaceholder || 'z.B. Musterstraße 12, 10115 Berlin'}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              {/* Haupt-Logo (Beitrittsseite / Web) */}
              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-1 font-bold">
                  {adminLang === 'fr' ? "Logo principal (Page d'adhésion / Web)" : 'Haupt-Logo (Beitrittsseite / Web)'}
                </label>
                <p className="text-[11px] text-white/40 mb-2">
                  {adminLang === 'fr'
                    ? "Logo complet avec le nom de la marque pour la page d'adhésion."
                    : 'Vollständiges Logo mit Markenname & Text für die Treue-Beitrittsseite.'}
                </p>
                <input 
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          let width = img.width;
                          let height = img.height;
                          const maxSize = 500;
                          
                          if (width > height) {
                            if (width > maxSize) {
                              height *= maxSize / width;
                              width = maxSize;
                            }
                          } else {
                            if (height > maxSize) {
                              width *= maxSize / height;
                              height = maxSize;
                            }
                          }
                          
                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            ctx.drawImage(img, 0, 0, width, height);
                            const dataUrl = canvas.toDataURL('image/png');
                            setEditMerchantLogo(dataUrl);
                          }
                        };
                        img.src = event.target?.result as string;
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
                {editMerchantLogo && (
                  <div className="mt-3 flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl">
                    <div className="flex items-center gap-3">
                      <img src={editMerchantLogo} alt="Logo" className="w-12 h-12 object-contain rounded-lg bg-black/50 p-1 border border-white/10" />
                      <div>
                        <p className="text-xs text-green-400 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-400"></span>
                          {adminLang === 'fr' ? 'Logo principal actif' : 'Haupt-Logo aktiv'}
                        </p>
                        <p className="text-[10px] text-white/40">{adminLang === 'fr' ? "Page d'adhésion (/join/...)" : 'Beitrittsseite (/join/...)'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditMerchantLogo('')}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-lg border border-red-500/20 transition-all"
                    >
                      {adminLang === 'fr' ? 'Supprimer' : 'Entfernen'}
                    </button>
                  </div>
                )}
              </div>

              {/* Wallet-Icon (Google & Apple Wallet) */}
              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-1 font-bold">
                  {adminLang === 'fr' ? 'Icône Wallet (Google & Apple Wallet)' : 'Wallet-Icon (Google & Apple Wallet)'}
                </label>
                <p className="text-[11px] text-white/40 mb-2">
                  {adminLang === 'fr'
                    ? "Symbole/icône sans texte pour l'affichage circulaire dans Google & Apple Wallet."
                    : 'Symbol/Icon ohne Text für die runde Kartenanzeige in Google & Apple Wallet (z.B. nur der Würfel).'}
                </p>
                <input 
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const img = new Image();
                        img.onload = () => {
                          const canvas = document.createElement('canvas');
                          let width = img.width;
                          let height = img.height;
                          const maxSize = 500;
                          
                          if (width > height) {
                            if (width > maxSize) {
                              height *= maxSize / width;
                              width = maxSize;
                            }
                          } else {
                            if (height > maxSize) {
                              width *= maxSize / height;
                              height = maxSize;
                            }
                          }
                          
                          canvas.width = width;
                          canvas.height = height;
                          const ctx = canvas.getContext('2d');
                          if (ctx) {
                            ctx.drawImage(img, 0, 0, width, height);
                            const dataUrl = canvas.toDataURL('image/png');
                            setEditMerchantWalletLogo(dataUrl);
                          }
                        };
                        img.src = event.target?.result as string;
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
                {editMerchantWalletLogo ? (
                  <div className="mt-3 flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl">
                    <div className="flex items-center gap-3">
                      <img src={editMerchantWalletLogo} alt="Wallet Icon" className="w-12 h-12 object-contain rounded-full bg-black/60 p-1 border border-white/10 shadow" />
                      <div>
                        <p className="text-xs text-green-400 font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-green-400"></span>
                          {adminLang === 'fr' ? 'Icône Wallet active' : 'Wallet-Icon aktiv'}
                        </p>
                        <p className="text-[10px] text-white/40">
                          {adminLang === 'fr' ? 'Badge Wallet circulaire & tampons' : 'Rundes Wallet-Badge & Stempel'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditMerchantWalletLogo('')}
                      className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-lg border border-red-500/20 transition-all"
                    >
                      {adminLang === 'fr' ? 'Supprimer' : 'Entfernen'}
                    </button>
                  </div>
                ) : (
                  <p className="text-[10px] text-white/30 mt-1.5 italic">
                    {adminLang === 'fr' ? 'Si vide, le logo principal sera utilisé.' : 'Wenn leer, wird das Haupt-Logo verwendet.'}
                  </p>
                )}
              </div>

              {/* Package, Custom Price & Setup Fee */}
              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.package || 'Paket'}</label>
                <select 
                  value={editMerchantPackage}
                  onChange={(e) => setEditMerchantPackage(e.target.value)}
                  className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                >
                  <option className="bg-[#111111] text-white" value="silber">{t.pkgSilver || 'Silber Paket (49€/Monat)'}</option>
                  <option className="bg-[#111111] text-white" value="gold">{t.pkgGold || 'Gold Paket (89€/Monat)'}</option>
                  <option className="bg-[#111111] text-white" value="custom">{t.customPackage || 'Individuelles Paket (Custom)'}</option>
                </select>
              </div>

              {editMerchantPackage === 'custom' && (
                <div>
                  <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.customPrice || 'Monatspreis (€/Monat)'}</label>
                  <input 
                    type="number"
                    value={editMerchantCustomPrice}
                    onChange={(e) => setEditMerchantCustomPrice(e.target.value)}
                    placeholder="z.B. 49"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              )}

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">{t.setupFee || 'Einmalige Setup-Gebühr (€)'}</label>
                <input 
                  type="number"
                  value={editMerchantSetupPrice}
                  onChange={(e) => setEditMerchantSetupPrice(e.target.value)}
                  placeholder={t.setupFeePlaceholder || 'z.B. 299 (oder 0 für Rabatt)'}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">
                  {adminLang === 'fr' ? 'Texte de récompense' : 'Belohnungstext'}
                </label>
                <input
                  type="text"
                  value={editMerchantRewardText}
                  onChange={e => setEditMerchantRewardText(e.target.value)}
                  placeholder={adminLang === 'fr' ? 'ex. 10 tampons = 1 gratuit' : 'z.B. 10 Stempel = 1 GRATIS Döner'}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">
                  {adminLang === 'fr' ? 'Nombre de tampons' : 'Anzahl Stempel'}
                </label>
                <select
                  value={editMerchantStampGoal}
                  onChange={e => setEditMerchantStampGoal(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                >
                  {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(num => (
                    <option key={num} value={num} className="bg-[#111111]">
                      {num} {adminLang === 'fr' ? 'tampons' : 'Stempel'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stempel-Design */}
              <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-4 space-y-3">
                <label className="block text-white/60 text-xs uppercase tracking-widest font-bold">
                  {adminLang === 'fr' ? 'Design des tampons' : 'Stempel-Design'}
                </label>
                
                {/* Mode Selector */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
                  <button
                    type="button"
                    onClick={() => setEditMerchantStampType('emoji')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      editMerchantStampType === 'emoji' 
                        ? 'bg-[#D4AF37] text-black shadow' 
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <span>✨</span> Emoji
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMerchantStampType('logo')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      editMerchantStampType === 'logo' 
                        ? 'bg-[#D4AF37] text-black shadow' 
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    <span>🖼️</span> {adminLang === 'fr' ? 'Logo / Icône perso' : 'Eigenes Logo / Icon'}
                  </button>
                </div>

                {editMerchantStampType === 'emoji' ? (
                  <div className="space-y-2 pt-1">
                    <select
                      value={!['☕️','🥐','🍔','🍕','✂️','💅','💆‍♀️','🍺','🍹','🛍️','⭐'].includes(editMerchantStampSymbol) ? 'custom' : editMerchantStampSymbol}
                      onChange={(e) => {
                        if (e.target.value === 'custom') setEditMerchantStampSymbol('✨');
                        else setEditMerchantStampSymbol(e.target.value);
                      }}
                      className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] text-sm"
                    >
                      <option value="☕️">☕️ Kaffeetasse (Café)</option>
                      <option value="🥐">🥐 Croissant (Bäckerei)</option>
                      <option value="🍔">🍔 Burger (Restaurant/Imbiss)</option>
                      <option value="🍕">🍕 Pizza (Pizzeria)</option>
                      <option value="✂️">✂️ Schere (Friseur/Barbershop)</option>
                      <option value="💅">💅 Nagellack (Nagelstudio)</option>
                      <option value="💆‍♀️">💆‍♀️ Massage (Spa/Kosmetik)</option>
                      <option value="🍺">🍺 Bier (Bar/Pub)</option>
                      <option value="🍹">🍹 Cocktail (Bar)</option>
                      <option value="🛍️">🛍️ Einkaufstasche (Einzelhandel)</option>
                      <option value="⭐">⭐ Stern (Allgemein)</option>
                      <option value="custom">✍️ Eigenes Emoji eingeben...</option>
                    </select>
                    {(!['☕️','🥐','🍔','🍕','✂️','💅','💆‍♀️','🍺','🍹','🛍️','⭐'].includes(editMerchantStampSymbol)) && (
                      <input
                        type="text"
                        placeholder="Füge dein Emoji ein..."
                        value={editMerchantStampSymbol}
                        onChange={(e) => setEditMerchantStampSymbol(e.target.value)}
                        className="w-full bg-[#1A1A1A] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-sm"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    {/* Checkbox: Use wallet logo */}
                    <label className="flex items-center gap-2.5 cursor-pointer bg-white/5 p-2.5 rounded-xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                      <input
                        type="checkbox"
                        checked={editMerchantUseWalletLogo}
                        onChange={(e) => setEditMerchantUseWalletLogo(e.target.checked)}
                        className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-black/50 border-white/20"
                      />
                      <span className="text-xs text-white/90 font-medium">
                        {adminLang === 'fr' ? "Utiliser l'icône Wallet du commerçant comme tampon" : 'Wallet-Icon des Händlers als Stempel verwenden'}
                      </span>
                    </label>

                    {/* Checkbox: Fill full stamp circle */}
                    <label className="flex items-center gap-2.5 cursor-pointer bg-white/5 p-2.5 rounded-xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                      <input
                        type="checkbox"
                        checked={editMerchantStampLogoFill}
                        onChange={(e) => setEditMerchantStampLogoFill(e.target.checked)}
                        className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-black/50 border-white/20"
                      />
                      <span className="text-xs text-white/90 font-medium">
                        {adminLang === 'fr'
                          ? "Remplir tout le cercle avec l'image (avec arrière-plan)"
                          : 'Kreis komplett mit Bild ausfüllen (inkl. eigenem Hintergrund)'}
                      </span>
                    </label>

                    {/* Or upload custom stamp icon */}
                    {!editMerchantUseWalletLogo && (
                      <div>
                        <label className="block text-[11px] text-white/50 mb-1.5">
                          {adminLang === 'fr'
                            ? 'Téléverser une icône de tampon (PNG transparent recommandé) :'
                            : 'Eigenes Stempel-Icon hochladen (PNG transparent empfohlen):'}
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                const img = new Image();
                                img.onload = () => {
                                  const canvas = document.createElement('canvas');
                                  let width = img.width;
                                  let height = img.height;
                                  const maxSize = 300;
                                  if (width > height) {
                                    if (width > maxSize) {
                                      height *= maxSize / width;
                                      width = maxSize;
                                    }
                                  } else {
                                    if (height > maxSize) {
                                      width *= maxSize / height;
                                      height = maxSize;
                                    }
                                  }
                                  canvas.width = width;
                                  canvas.height = height;
                                  const ctx = canvas.getContext('2d');
                                  if (ctx) {
                                    ctx.drawImage(img, 0, 0, width, height);
                                    setEditMerchantStampLogo(canvas.toDataURL('image/png'));
                                  }
                                };
                                img.src = event.target?.result as string;
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
                        />
                        {editMerchantStampLogo && (
                          <div className="mt-2 flex items-center justify-between bg-black/40 p-2 rounded-xl border border-white/5">
                            <span className="text-[11px] text-green-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                              {adminLang === 'fr' ? 'Icône personnalisée active' : 'Eigenes Icon aktiv'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setEditMerchantStampLogo('')}
                              className="text-[10px] text-red-400 hover:text-red-300"
                            >
                              {adminLang === 'fr' ? 'Supprimer' : 'Löschen'}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Live Preview */}
                <div className="pt-2 border-t border-white/5">
                  <span className="text-[10px] uppercase tracking-wider text-white/40 block mb-2 font-bold text-center">
                    {adminLang === 'fr' ? 'Aperçu en direct des tampons' : 'Live-Vorschau der Stempel'}
                  </span>
                  <div className="flex items-center justify-center gap-8 bg-black/40 rounded-xl p-3 border border-white/5">
                    {/* Ungestempelt */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div 
                        className="w-11 h-11 rounded-full flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: 'rgba(212,175,55,0.07)',
                          border: '2px solid rgba(212,175,55,0.3)',
                        }}
                      >
                        {(editMerchantStampType === 'logo' && (editMerchantUseWalletLogo ? (editMerchantWalletLogo || editMerchantLogo) : editMerchantStampLogo)) ? (
                          <img 
                            src={editMerchantUseWalletLogo ? (editMerchantWalletLogo || editMerchantLogo) : editMerchantStampLogo} 
                            alt="Stamp uncollected" 
                            className={editMerchantStampLogoFill ? "w-full h-full object-cover rounded-full opacity-25 grayscale" : "w-7 h-7 object-contain opacity-25 grayscale"}
                          />
                        ) : (
                          <span className="text-lg opacity-20">{editMerchantStampSymbol}</span>
                        )}
                      </div>
                      <span className="text-[9px] text-white/40 font-medium">
                        {adminLang === 'fr' ? 'Non tamponné' : 'Ungestempelt'}
                      </span>
                    </div>

                    {/* Gestempelt */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div 
                        className="w-11 h-11 rounded-full flex items-center justify-center relative overflow-hidden shadow-md"
                        style={{
                          background: editMerchantStampLogoFill
                            ? '#000000'
                            : `radial-gradient(circle at 35% 28%, ${editMerchantColor || '#D4AF37'}, ${editMerchantColor || '#D4AF37'}, #5C3D08)`,
                          border: `2px solid ${editMerchantColor || '#D4AF37'}`,
                          boxShadow: `0 0 12px rgba(212,175,55,0.5)`,
                        }}
                      >
                        {(editMerchantStampType === 'logo' && (editMerchantUseWalletLogo ? (editMerchantWalletLogo || editMerchantLogo) : editMerchantStampLogo)) ? (
                          <img 
                            src={editMerchantUseWalletLogo ? (editMerchantWalletLogo || editMerchantLogo) : editMerchantStampLogo} 
                            alt="Stamp collected" 
                            className={editMerchantStampLogoFill ? "w-full h-full object-cover rounded-full" : "w-7 h-7 object-contain drop-shadow"}
                          />
                        ) : (
                          <span className="text-lg">{editMerchantStampSymbol}</span>
                        )}
                      </div>
                      <span className="text-[9px] text-[#D4AF37] font-bold">
                        {adminLang === 'fr' ? 'Tamponné' : 'Gestempelt'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-white/60 text-xs uppercase tracking-widest mb-2 font-bold">
                  {adminLang === 'fr' ? 'Langue' : 'Sprache'}
                </label>
                <select
                  value={editMerchantLanguage}
                  onChange={e => setEditMerchantLanguage(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                >
                  <option value="de" className="bg-[#111111]">{adminLang === 'fr' ? 'Allemand' : 'Deutsch'}</option>
                  <option value="en" className="bg-[#111111]">{adminLang === 'fr' ? 'Anglais' : 'Englisch'}</option>
                  <option value="fr" className="bg-[#111111]">{adminLang === 'fr' ? 'Français' : 'Französisch'}</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setEditMerchant(null)}
                  className="flex-1 py-3 bg-white/10 text-white font-bold rounded-xl hover:bg-white/20 transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleSaveMerchant}
                  disabled={savingEditMerchant}
                  className="flex-1 py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#C5A030] transition-colors disabled:opacity-50"
                >
                  {savingEditMerchant ? t.pleaseWait : t.save}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Merchant Modal */}
      {showCreateMerchant && (
        <div className="fixed inset-0 bg-black/80 flex items-start justify-center p-4 z-50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#111111] border border-white/10 rounded-3xl p-8 max-w-md w-full my-8">
            <h3 className="text-xl font-bold text-white mb-2">{t.createMerchantTitle}</h3>
            <p className="text-white/60 text-sm mb-6">
              {t.createMerchantDesc}
            </p>

            {createdMerchantResult ? (
              <div className="space-y-6">
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
                  <p className="text-green-500 font-bold mb-2">{t.merchantCreatedSuccessTitle}</p>
                  <div className="space-y-2 mt-4 text-sm">
                    <p className="text-white/60">{t.dashboardLink}</p>
                    <a href={`/dashboard/${createdMerchantResult.slug}`} target="_blank" rel="noreferrer" className="text-blue-400 block break-all">
                      https://treue.marketif.de/dashboard/{createdMerchantResult.slug}
                    </a>
                    <p className="text-white/60 mt-4">{t.scannerLink}</p>
                    <a href={`/${createdMerchantResult.slug}`} target="_blank" rel="noreferrer" className="text-blue-400 block break-all">
                      https://treue.marketif.de/{createdMerchantResult.slug}
                    </a>
                    <p className="text-white/60 mt-4">Join-Link:</p>
                    <a href={`/join/${createdMerchantResult.slug}`} target="_blank" rel="noreferrer" className="text-blue-400 block break-all">
                      https://treue.marketif.de/join/{createdMerchantResult.slug}
                    </a>
                    <p className="text-white/60 mt-4">{t.adminPin}</p>
                    <p className="text-2xl font-mono text-white tracking-widest">{createdMerchantResult.pin}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowCreateMerchant(false);
                    setCreatedMerchantResult(null);
                    setNewMerchantName('');
                    setNewMerchantLogo('');
                    setNewMerchantWalletLogo('');
                    setNewMerchantSymbol('⭐');
                    setNewMerchantStampType('emoji');
                    setNewMerchantStampLogo('');
                    setNewMerchantUseWalletLogo(true);
                    setNewMerchantStampLogoFill(false);
                    setNewMerchantContactName('');
                    setNewMerchantContactPhone('');
                    setNewMerchantContactEmail('');
                    setNewMerchantAddress('');
                  }}
                  className="w-full py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors"
                >
                  Schließen
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.merchantName}</label>
                  <input 
                    type="text"
                    value={newMerchantName}
                    onChange={(e) => setNewMerchantName(e.target.value)}
                    placeholder={t.merchantNamePlaceholder}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.contactPerson || 'Ansprechpartner / Inhaber'}</label>
                  <input 
                    type="text"
                    value={newMerchantContactName}
                    onChange={(e) => setNewMerchantContactName(e.target.value)}
                    placeholder={t.contactPersonPlaceholder || 'z.B. Max Mustermann'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">{t.contactPhone || 'Telefon / WhatsApp'}</label>
                    <input 
                      type="tel"
                      value={newMerchantContactPhone}
                      onChange={(e) => setNewMerchantContactPhone(e.target.value)}
                      placeholder={t.contactPhonePlaceholder || 'z.B. +49 176 12345678'}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">{t.contactEmail || 'E-Mail-Adresse'}</label>
                    <input 
                      type="email"
                      value={newMerchantContactEmail}
                      onChange={(e) => setNewMerchantContactEmail(e.target.value)}
                      placeholder={t.contactEmailPlaceholder || 'z.B. info@geschaeft.de'}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.storeAddress || 'Anschrift des Ladens (Für Wallet & Rechnung)'}</label>
                  <input 
                    type="text"
                    value={newMerchantAddress}
                    onChange={(e) => setNewMerchantAddress(e.target.value)}
                    placeholder={t.storeAddressPlaceholder || 'z.B. Musterstraße 12, 10115 Berlin'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.primaryColor}</label>
                  <div className="flex gap-3">
                    <input 
                      type="color"
                      value={newMerchantColor}
                      onChange={(e) => setNewMerchantColor(e.target.value)}
                      className="w-12 h-12 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                    />
                    <input 
                      type="text"
                      value={newMerchantColor}
                      onChange={(e) => setNewMerchantColor(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Haupt-Logo (Beitrittsseite / Web) */}
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">
                    {adminLang === 'fr' ? "Logo principal (Page d'adhésion / Web)" : 'Haupt-Logo (Beitrittsseite / Web)'}
                  </label>
                  <p className="text-[11px] text-white/40 mb-2">
                    {adminLang === 'fr'
                      ? "Logo complet avec texte pour la page d'adhésion (/join/...)."
                      : 'Vollständiges Logo mit Text für die Treue-Beitrittsseite (/join/...).'}
                  </p>
                  <input 
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const img = new Image();
                          img.onload = () => {
                            const canvas = document.createElement('canvas');
                            let width = img.width;
                            let height = img.height;
                            const maxSize = 500;
                            
                            if (width > height) {
                              if (width > maxSize) {
                                height *= maxSize / width;
                                width = maxSize;
                              }
                            } else {
                              if (height > maxSize) {
                                width *= maxSize / height;
                                height = maxSize;
                              }
                            }
                            
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, width, height);
                              const dataUrl = canvas.toDataURL('image/png');
                              setNewMerchantLogo(dataUrl);
                            }
                          };
                          img.src = event.target?.result as string;
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  {newMerchantLogo && (
                    <div className="mt-2 text-green-400 text-xs flex items-center">
                      <span className="w-2 h-2 rounded-full bg-green-400 mr-2"></span>
                      {adminLang === 'fr' ? 'Logo principal chargé et optimisé' : 'Haupt-Logo erfolgreich geladen & optimiert'}
                    </div>
                  )}
                </div>

                {/* Wallet-Icon (Google & Apple Wallet) */}
                <div>
                  <label className="block text-xs font-medium text-white/70 mb-1">
                    {adminLang === 'fr' ? 'Icône Wallet (Google & Apple Wallet)' : 'Wallet-Icon (Google & Apple Wallet)'}
                  </label>
                  <p className="text-[11px] text-white/40 mb-2">
                    {adminLang === 'fr'
                      ? "Symbole/icône sans texte pour l'affichage circulaire dans Google & Apple Wallet."
                      : 'Symbol/Icon ohne Text für die runde Kartenanzeige in Google & Apple Wallet (z.B. nur der Würfel).'}
                  </p>
                  <input 
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          const img = new Image();
                          img.onload = () => {
                            const canvas = document.createElement('canvas');
                            let width = img.width;
                            let height = img.height;
                            const maxSize = 500;
                            
                            if (width > height) {
                              if (width > maxSize) {
                                height *= maxSize / width;
                                width = maxSize;
                              }
                            } else {
                              if (height > maxSize) {
                                width *= maxSize / height;
                                height = maxSize;
                              }
                            }
                            
                            canvas.width = width;
                            canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            if (ctx) {
                              ctx.drawImage(img, 0, 0, width, height);
                              const dataUrl = canvas.toDataURL('image/png');
                              setNewMerchantWalletLogo(dataUrl);
                            }
                          };
                          img.src = event.target?.result as string;
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                  {newMerchantWalletLogo ? (
                    <div className="mt-2 flex items-center gap-3 bg-black/40 p-2.5 rounded-xl border border-white/5">
                      <img src={newMerchantWalletLogo} alt="Wallet Icon Preview" className="w-10 h-10 rounded-full object-contain bg-black/50 p-1 border border-white/10 shadow" />
                      <div className="text-green-400 text-xs flex items-center">
                        <span className="w-2 h-2 rounded-full bg-green-400 mr-2"></span>
                        {adminLang === 'fr' ? 'Icône Wallet active' : 'Wallet-Icon aktiv'}
                      </div>
                    </div>
                  ) : (
                    <p className="text-[10px] text-white/30 mt-1 italic">
                      {adminLang === 'fr' ? 'Si vide, le logo principal sera utilisé.' : 'Wenn leer, wird das Haupt-Logo verwendet.'}
                    </p>
                  )}
                </div>

                {/* Stempel-Design */}
                <div className="bg-white/[0.02] border border-white/10 rounded-2xl p-4 space-y-3">
                  <label className="block text-white/60 text-xs uppercase tracking-widest font-bold">
                    {t.stampSymbol || 'Stempel-Design'}
                  </label>
                  
                  {/* Mode Selector */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
                    <button
                      type="button"
                      onClick={() => setNewMerchantStampType('emoji')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        newMerchantStampType === 'emoji' 
                          ? 'bg-[#D4AF37] text-black shadow' 
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <span>✨</span> Emoji
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewMerchantStampType('logo')}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                        newMerchantStampType === 'logo' 
                          ? 'bg-[#D4AF37] text-black shadow' 
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <span>🖼️</span> {adminLang === 'fr' ? 'Logo / Icône perso' : 'Eigenes Logo / Icon'}
                    </button>
                  </div>

                  {newMerchantStampType === 'emoji' ? (
                    <div className="space-y-2 pt-1">
                      <select 
                        value={!['☕️','🥐','🍔','🍕','✂️','💅','💆‍♀️','🍺','🍹','🛍️','⭐'].includes(newMerchantSymbol) ? 'custom' : newMerchantSymbol}
                        onChange={(e) => {
                          if (e.target.value === 'custom') setNewMerchantSymbol('✨');
                          else setNewMerchantSymbol(e.target.value);
                        }}
                        className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37] text-sm"
                      >
                        <option value="☕️">☕️ Kaffeetasse (Café)</option>
                        <option value="🥐">🥐 Croissant (Bäckerei)</option>
                        <option value="🍔">🍔 Burger (Restaurant/Imbiss)</option>
                        <option value="🍕">🍕 Pizza (Pizzeria)</option>
                        <option value="✂️">✂️ Schere (Friseur/Barbershop)</option>
                        <option value="💅">💅 Nagellack (Nagelstudio)</option>
                        <option value="💆‍♀️">💆‍♀️ Massage (Spa/Kosmetik)</option>
                        <option value="🍺">🍺 Bier (Bar/Pub)</option>
                        <option value="🍹">🍹 Cocktail (Bar)</option>
                        <option value="🛍️">🛍️ Einkaufstasche (Einzelhandel)</option>
                        <option value="⭐">⭐ Stern (Allgemein)</option>
                        <option value="custom">✍️ Eigenes Emoji eingeben...</option>
                      </select>
                      {(!['☕️','🥐','🍔','🍕','✂️','💅','💆‍♀️','🍺','🍹','🛍️','⭐'].includes(newMerchantSymbol)) && (
                        <input 
                          type="text"
                          placeholder="Füge dein Emoji ein..."
                          value={newMerchantSymbol}
                          onChange={(e) => setNewMerchantSymbol(e.target.value)}
                          className="w-full bg-[#1A1A1A] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-[#D4AF37] text-sm"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {/* Checkbox: Use wallet logo */}
                      <label className="flex items-center gap-2.5 cursor-pointer bg-white/5 p-2.5 rounded-xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                        <input
                          type="checkbox"
                          checked={newMerchantUseWalletLogo}
                          onChange={(e) => setNewMerchantUseWalletLogo(e.target.checked)}
                          className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-black/50 border-white/20"
                        />
                        <span className="text-xs text-white/90 font-medium">
                          {adminLang === 'fr' ? "Utiliser l'icône Wallet du commerçant comme tampon" : 'Wallet-Icon des Händlers als Stempel verwenden'}
                        </span>
                      </label>

                      {/* Checkbox: Fill full stamp circle */}
                      <label className="flex items-center gap-2.5 cursor-pointer bg-white/5 p-2.5 rounded-xl border border-white/5 hover:bg-white/[0.08] transition-colors">
                        <input
                          type="checkbox"
                          checked={newMerchantStampLogoFill}
                          onChange={(e) => setNewMerchantStampLogoFill(e.target.checked)}
                          className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-black/50 border-white/20"
                        />
                        <span className="text-xs text-white/90 font-medium">
                          {adminLang === 'fr'
                            ? "Remplir tout le cercle avec l'image (avec arrière-plan)"
                            : 'Kreis komplett mit Bild ausfüllen (inkl. eigenem Hintergrund)'}
                        </span>
                      </label>

                      {/* Or upload custom stamp icon */}
                      {!newMerchantUseWalletLogo && (
                        <div>
                          <label className="block text-[11px] text-white/50 mb-1.5">
                            {adminLang === 'fr'
                              ? 'Téléverser une icône de tampon (PNG transparent recommandé) :'
                              : 'Eigenes Stempel-Icon hochladen (PNG transparent empfohlen):'}
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (event) => {
                                  const img = new Image();
                                  img.onload = () => {
                                    const canvas = document.createElement('canvas');
                                    let width = img.width;
                                    let height = img.height;
                                    const maxSize = 300;
                                    if (width > height) {
                                      if (width > maxSize) {
                                        height *= maxSize / width;
                                        width = maxSize;
                                      }
                                    } else {
                                      if (height > maxSize) {
                                        width *= maxSize / height;
                                        height = maxSize;
                                      }
                                    }
                                    canvas.width = width;
                                    canvas.height = height;
                                    const ctx = canvas.getContext('2d');
                                    if (ctx) {
                                      ctx.drawImage(img, 0, 0, width, height);
                                      setNewMerchantStampLogo(canvas.toDataURL('image/png'));
                                    }
                                  };
                                  img.src = event.target?.result as string;
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="w-full text-xs text-white/70 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
                          />
                          {newMerchantStampLogo && (
                            <div className="mt-2 flex items-center justify-between bg-black/40 p-2 rounded-xl border border-white/5">
                              <span className="text-[11px] text-green-400 flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                                {adminLang === 'fr' ? 'Icône personnalisée active' : 'Eigenes Icon aktiv'}
                              </span>
                              <button
                                type="button"
                                onClick={() => setNewMerchantStampLogo('')}
                                className="text-[10px] text-red-400 hover:text-red-300"
                              >
                                {adminLang === 'fr' ? 'Supprimer' : 'Löschen'}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Live Preview */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[10px] uppercase tracking-wider text-white/40 block mb-2 font-bold text-center">
                      {adminLang === 'fr' ? 'Aperçu en direct des tampons' : 'Live-Vorschau der Stempel'}
                    </span>
                    <div className="flex items-center justify-center gap-8 bg-black/40 rounded-xl p-3 border border-white/5">
                      {/* Ungestempelt */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div 
                          className="w-11 h-11 rounded-full flex items-center justify-center relative overflow-hidden"
                          style={{
                            background: 'rgba(212,175,55,0.07)',
                            border: '2px solid rgba(212,175,55,0.3)',
                          }}
                        >
                          {(newMerchantStampType === 'logo' && (newMerchantUseWalletLogo ? (newMerchantWalletLogo || newMerchantLogo) : newMerchantStampLogo)) ? (
                            <img 
                              src={newMerchantUseWalletLogo ? (newMerchantWalletLogo || newMerchantLogo) : newMerchantStampLogo} 
                              alt="Stamp uncollected" 
                              className={newMerchantStampLogoFill ? "w-full h-full object-cover rounded-full opacity-25 grayscale" : "w-7 h-7 object-contain opacity-25 grayscale"}
                            />
                          ) : (
                            <span className="text-lg opacity-20">{newMerchantSymbol}</span>
                          )}
                        </div>
                        <span className="text-[9px] text-white/40 font-medium">
                          {adminLang === 'fr' ? 'Non tamponné' : 'Ungestempelt'}
                        </span>
                      </div>

                      {/* Gestempelt */}
                      <div className="flex flex-col items-center gap-1.5">
                        <div 
                          className="w-11 h-11 rounded-full flex items-center justify-center relative overflow-hidden shadow-md"
                          style={{
                            background: newMerchantStampLogoFill
                              ? '#000000'
                              : `radial-gradient(circle at 35% 28%, ${newMerchantColor || '#D4AF37'}, ${newMerchantColor || '#D4AF37'}, #5C3D08)`,
                            border: `2px solid ${newMerchantColor || '#D4AF37'}`,
                            boxShadow: `0 0 12px rgba(212,175,55,0.5)`,
                          }}
                        >
                          {(newMerchantStampType === 'logo' && (newMerchantUseWalletLogo ? (newMerchantWalletLogo || newMerchantLogo) : newMerchantStampLogo)) ? (
                            <img 
                              src={newMerchantUseWalletLogo ? (newMerchantWalletLogo || newMerchantLogo) : newMerchantStampLogo} 
                              alt="Stamp collected" 
                              className={newMerchantStampLogoFill ? "w-full h-full object-cover rounded-full" : "w-7 h-7 object-contain drop-shadow"}
                            />
                          ) : (
                            <span className="text-lg">{newMerchantSymbol}</span>
                          )}
                        </div>
                        <span className="text-[9px] text-[#D4AF37] font-bold">
                          {adminLang === 'fr' ? 'Tamponné' : 'Gestempelt'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.language}</label>
                  <select 
                    value={newMerchantLanguage}
                    onChange={(e) => setNewMerchantLanguage(e.target.value)}
                    className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="de">{t.langDe}</option>
                    <option value="en">{t.langEn}</option>
                    <option value="fr">{t.langFr}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.package}</label>
                  <select 
                    value={newMerchantPackage}
                    onChange={(e) => setNewMerchantPackage(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option className="bg-[#111111] text-white" value="silber">{t.pkgSilver}</option>
                    <option className="bg-[#111111] text-white" value="gold">{t.pkgGold}</option>
                    <option className="bg-[#111111] text-white" value="custom">{t.customPackage}</option>
                  </select>
                </div>

                {newMerchantPackage === 'custom' && (
                  <div>
                    <label className="block text-xs font-medium text-white/50 mb-2">{t.customPrice}</label>
                    <input 
                      type="number"
                      value={newMerchantPrice}
                      onChange={(e) => setNewMerchantPrice(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">{t.setupFee || 'Einmalige Setup-Gebühr (€)'}</label>
                  <input 
                    type="number"
                    value={newMerchantSetupPrice}
                    onChange={(e) => setNewMerchantSetupPrice(e.target.value)}
                    placeholder={t.setupFeePlaceholder || 'z.B. 299 (oder 0 für Rabatt)'}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">Stempel-Ziel (Anzahl Stempel für Belohnung)</label>
                  <input 
                    type="number"
                    min="3"
                    max="14"
                    value={newMerchantStampGoal}
                    onChange={(e) => setNewMerchantStampGoal(parseInt(e.target.value) || 9)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-white/50 mb-2">Belohnungstext (Für Wallet & Push)</label>
                  <input 
                    type="text"
                    value={newMerchantRewardText}
                    onChange={(e) => setNewMerchantRewardText(e.target.value)}
                    placeholder="z.B. Dein Gratis-Lieblingsgericht ist bereit"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="flex gap-4 mt-8 pt-4 border-t border-white/10">
                  <button
                    onClick={() => setShowCreateMerchant(false)}
                    className="flex-1 py-3 text-white/60 font-medium hover:text-white transition-colors"
                    disabled={creatingMerchant}
                  >{t.cancel}</button>
                  <button
                    onClick={handleCreateMerchant}
                    disabled={creatingMerchant || !newMerchantName}
                    className="flex-1 py-3 bg-[#D4AF37] text-black font-bold rounded-xl hover:bg-[#c4a130] transition-colors disabled:opacity-50"
                  >
                    {creatingMerchant ? t.creatingBtn : t.createMerchantSubmitBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDeleteMerchant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111111] border border-red-500/30 w-full max-w-md rounded-3xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setConfirmDeleteMerchant(null)}
              className="absolute top-4 right-4 text-white/40 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>
            <div className="flex flex-col items-center text-center mb-6 mt-4">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 text-red-500">
                <Trash2 size={32} />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">{t.confirmDeleteMerchant}</h2>
              <p className="text-white/60 text-sm leading-relaxed">
                {t.deleteMerchantWarning1} <span className="font-bold text-red-400">{confirmDeleteMerchant.name}</span> {t.deleteMerchantWarning2}
              </p>
            </div>
            
            <div className="flex gap-4">
              <button
                onClick={() => setConfirmDeleteMerchant(null)}
                className="flex-1 py-3 bg-white/5 border border-white/10 text-white font-medium rounded-xl hover:bg-white/10 transition-colors"
                disabled={deletingMerchant}
              >{t.cancel}</button>
              <button
                onClick={handleDeleteMerchant}
                disabled={deletingMerchant}
                className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deletingMerchant ? <RefreshCw className="animate-spin" size={18} /> : t.yesDeleteAll}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Generator Modal */}
      {invoiceMerchant && (
        <InvoiceModal
          merchant={invoiceMerchant}
          onClose={() => setInvoiceMerchant(null)}
          adminLang={adminLang}
          onInvoiceSaved={fetchArchivedInvoices}
        />
      )}

      {/* Archived Invoice Modal */}
      {editingArchivedInvoice && (
        <InvoiceModal
          merchant={editingArchivedInvoice.merchant}
          initialInvoice={editingArchivedInvoice.invoice}
          onClose={() => setEditingArchivedInvoice(null)}
          adminLang={adminLang}
          onInvoiceSaved={fetchArchivedInvoices}
        />
      )}

      {/* Performance Report Modal */}
      {reportMerchant && (
        <ReportModal
          merchant={reportMerchant}
          onClose={() => setReportMerchant(null)}
          adminLang={adminLang}
        />
      )}
    </main>
  );
}
