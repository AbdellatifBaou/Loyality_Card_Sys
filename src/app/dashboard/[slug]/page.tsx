'use client';

import { useState, useEffect, use } from 'react';
import { Users, Award, Gift, Activity, Bell, CreditCard, RefreshCw, Trash2, AlertTriangle, Lock, LogOut, UserPlus, Settings, Download, X, Edit3, Minus, Plus, Clock, BarChart2, BarChart3, Printer, Megaphone, Send, ExternalLink, Eye, EyeOff, CheckCircle, Save, Star, MessageCircle, Copy, Check, Smartphone } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PRICING } from '@/lib/pricing';
import { MERCHANT_DICT } from '@/locales/merchant';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import TableStandModal from '@/components/TableStandModal';

export default function MerchantDashboardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = use(params);
  const slug = decodeURIComponent(rawSlug).toLowerCase();
  const [password, setPassword] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAccountLocked, setIsAccountLocked] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [merchant, setMerchant] = useState<any>(null);
  const [preMerchant, setPreMerchant] = useState<any>(null);
  const [preLoading, setPreLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  
  useEffect(() => {
    async function loadPreMerchant() {
      const { data } = await supabase.from('merchants_loyality').select('*').eq('slug', slug).single();
      if (data) {
        setPreMerchant(data);
        if (data.failed_login_attempts >= 5 || (data.lockout_until && new Date(data.lockout_until) > new Date())) {
          setIsAccountLocked(true);
          setAuthError(data.language === 'fr' 
            ? 'Ce compte commerçant a été verrouillé après 5 tentatives infructueuses. Veuillez contacter Marketif (contact@marketif.net / WhatsApp: +212666979312) pour débloquer votre accès.'
            : 'Dieser Händler-Account wurde nach 5 Fehlversuchen gesperrt. Bitte kontaktiere den Marketif Support (kontakt@marketif.de / WhatsApp: +4917641932492), um den Zugang freizuschalten.');
        }
      } else {
        setNotFound(true);
      }
      setPreLoading(false);
    }
    loadPreMerchant();
  }, [slug]);

  const primaryColor = merchant?.primary_color || preMerchant?.primary_color || '#D4AF37';
  const lang = preMerchant?.language || merchant?.language || 'de';
  const t = MERCHANT_DICT[lang as keyof typeof MERCHANT_DICT] || MERCHANT_DICT.de;

  const [customerCount, setCustomerCount] = useState(0);
  const [earnCount, setEarnCount] = useState(0);
  const [redeemCount, setRedeemCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  
  const [confirmDelete, setConfirmDelete] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPin, setNewStaffPin] = useState('');
  // Customer detail panel
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [stampHistory, setStampHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [editPoints, setEditPoints] = useState<number | null>(null);
  const [savingPoints, setSavingPoints] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [systemNews, setSystemNews] = useState('');
  
  // New Analytics State
  const [currentMonthCustomers, setCurrentMonthCustomers] = useState(0);
  const [weekdayData, setWeekdayData] = useState<any[]>([]);
  const [hourlyData, setHourlyData] = useState<any[]>([]);
  const [totalLiability, setTotalLiability] = useState(0);
  const [retentionRate, setRetentionRate] = useState(0);
  const [topCustomers, setTopCustomers] = useState<any[]>([]);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'marketing' | 'billing' | 'qrcodes' | 'security' | 'push'>('overview');
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [pushSettings, setPushSettings] = useState<any>({});
  const [savingPush, setSavingPush] = useState(false);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [cumulativeMonthlyData, setCumulativeMonthlyData] = useState<any[]>([]);
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgSuccess, setMsgSuccess] = useState('');
  const [messages, setMessages] = useState<any[]>([]);

  // Stripe Billing State
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingError, setBillingError] = useState('');
  const [showTableStandModal, setShowTableStandModal] = useState(false);

  // Security State
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [pinChangeStatus, setPinChangeStatus] = useState<{loading: boolean, error: string, success: string}>({loading: false, error: '', success: ''});
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showOldPin, setShowOldPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [toastMessage, setToastMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);

  // PWA Install State
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [isStandaloneApp, setIsStandaloneApp] = useState(false);
  const [isIosDevice, setIsIosDevice] = useState(false);
  const [showIosInstallTip, setShowIosInstallTip] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    setIsStandaloneApp(standalone);
    const ua = window.navigator.userAgent.toLowerCase();
    setIsIosDevice(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setIsStandaloneApp(true);
      setDeferredInstallPrompt(null);
      setShowIosInstallTip(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
    } else if (isIosDevice) {
      setShowIosInstallTip(prev => !prev);
    } else {
      showToast(
        lang === 'fr'
          ? "Ouvrez le menu du navigateur et choisissez 'Installer l'application' ou 'Ajouter à l'écran d'accueil'."
          : "Öffne das Browser-Menü und wähle 'App installieren' oder 'Zum Startbildschirm hinzufügen'.",
        'success'
      );
    }
  };

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    
    try {
      const response = await fetch('/api/auth/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ pin: password, slug })
      });
      
      const data = await response.json();
      if (response.status === 423 || data.isLocked) {
        setIsAccountLocked(true);
        setAuthError(data.error);
        return;
      }
      if (response.ok && data.success) {
        // Check if the staff member has "Admin" in their name
        const staffName = data.staffName || data.merchant?.name || ''; // Fallback
        if (!data.merchant?.name?.toLowerCase().includes('admin') && 
            !data.staffName?.toLowerCase().includes('admin')) {
          setAuthError('Diese PIN hat keinen Zugriff auf das Dashboard.');
          return;
        }

        setIsAuthorized(true);
        localStorage.setItem(`auth_${slug}`, password);
        if (data.staffId) {
          localStorage.setItem(`staffId_${slug}`, data.staffId);
        }
      } else {
        setAuthError(data.error || 'Ungültige PIN');
      }
    } catch (err) {
      setAuthError((t as any).errConnection || 'Verbindungsfehler');
    }
  };

  useEffect(() => {
    if (!!localStorage.getItem(`auth_${slug}`)) {
      setIsAuthorized(true);
    }
  }, [slug]);

  const fetchData = async () => {
    if (!isAuthorized) return;
    setLoading(true);
    try {
      const response = await fetch('/api/admin/dashboard', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ slug, password: '2025' })
      });
      
      const resData = await response.json();
      
      if (!response.ok || !resData.success) {
        if (response.status === 401) {
          localStorage.removeItem(`auth_${slug}`);
          setIsAuthorized(false);
          setAuthError('Sitzung abgelaufen oder PIN falsch. Bitte neu einloggen.');
        } else {
          setAuthError(resData.error || (t as any).errLoad || 'Fehler beim Laden');
        }
        return;
      }
      
      const { 
        merchant: merchantData, 
        customerCount: cc, 
        earnStamps, 
        redeemStamps, 
        recentActivity: activity, 
        customers: cust, 
        staff: staffData,
        messages: fetchedMessages
      } = resData.data;

      if (!merchantData) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setMerchant(merchantData);

      // FRAUD DETECTION / ANOMALY DETECTION
      const detectedAnomalies: any[] = [];
      if (earnStamps && cust) {
        const stampsByCustomer = earnStamps
          .filter((s: any) => s.type === 'earn')
          .reduce((acc: any, curr: any) => {
          if (!acc[curr.customer_id]) acc[curr.customer_id] = [];
          acc[curr.customer_id].push(curr);
          return acc;
        }, {});

        for (const customerId in stampsByCustomer) {
          const sorted = stampsByCustomer[customerId].sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
          
          for (let i = 0; i < sorted.length; i++) {
            let sum = sorted[i].amount;
            
            // Single stamp >= 4
            if (sum >= 4) {
              const c = cust.find((x:any) => x.id === customerId);
              if (!detectedAnomalies.find(a => a.id === sorted[i].id)) {
                detectedAnomalies.push({
                  id: sorted[i].id,
                  type: 'HIGH_AMOUNT',
                  amount: sum,
                  created_at: sorted[i].created_at,
                  staff_id: sorted[i].staff_id,
                  customer_id: c?.wallet_object_id || customerId
                });
              }
              continue;
            }

            // Sliding window: sum stamps within 5 minutes
            for (let j = i + 1; j < sorted.length; j++) {
              const timeDiff = new Date(sorted[j].created_at).getTime() - new Date(sorted[i].created_at).getTime();
              if (timeDiff <= 5 * 60 * 1000) {
                sum += sorted[j].amount;
                if (sum >= 4) {
                  const c = cust.find((x:any) => x.id === customerId);
                  if (!detectedAnomalies.find(a => a.id === sorted[j].id)) {
                    detectedAnomalies.push({
                      id: sorted[j].id,
                      type: 'HIGH_AMOUNT',
                      amount: sum,
                      created_at: sorted[j].created_at,
                      staff_id: sorted[j].staff_id || sorted[i].staff_id,
                      customer_id: c?.wallet_object_id || customerId
                    });
                  }
                  break;
                }
              } else {
                break;
              }
            }
          }
        }
      }
      const dismissedStr = localStorage.getItem(`dismissed_anomalies_${merchantData.id}`) || '[]';
      let dismissedIds: string[] = [];
      try { dismissedIds = JSON.parse(dismissedStr); } catch (e) {}
      const filteredAnomalies = detectedAnomalies.filter((a: any) => !dismissedIds.includes(a.id));
      setAnomalies(filteredAnomalies.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5));

      // Fetch system news
      try {
        const newsRes = await fetch('/api/news');
        const newsData = await newsRes.json();
        if (newsData.active && newsData.message) {
          if (localStorage.getItem('dismissed_news') !== newsData.message) {
            setSystemNews(newsData.message);
          }
        }
      } catch (err) {}

      const currentPush = merchantData?.push_settings || {};
      setPushSettings({
        ...currentPush,
        welcome_bonus: currentPush.welcome_bonus !== undefined && currentPush.welcome_bonus !== null ? Number(currentPush.welcome_bonus) : 0,
        we_miss_you_days: currentPush.we_miss_you_days !== undefined && currentPush.we_miss_you_days !== null ? Number(currentPush.we_miss_you_days) : 30,
        hero_image: currentPush.hero_image || null,
        stamp_header: currentPush.stamp_header || `{points}${((MERCHANT_DICT as any)[merchantData?.language || 'de']?.defaultStampHeader1 || ' von 9 Stempeln ').replace('9', (merchantData?.stamp_goal || 9).toString())} ${merchantData?.stamp_symbol || '✨'}`,
        stamp_body: currentPush.stamp_body || `${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultStampBody || 'Du hast {points} Stempel gesammelt.'}${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultStampBodyEnd || ' Weiter so!'}`,
        reward_header: currentPush.reward_header || (MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.rewardHeader || 'Belohnung bereit! ✨',
        reward_body: currentPush.reward_body || merchantData?.reward_text || (MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultRewardBody || 'Herzlichen Glückwunsch!',
        redeem_header: currentPush.redeem_header || `${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.redeemHeader || 'Prämie eingelöst! '}${merchantData?.stamp_symbol || '✨'}`,
        redeem_body: currentPush.redeem_body || `${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.redeemBody || 'Viel Spaß mit deiner Prämie!'} ${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultRedeemBodyEnd || ' Deine Karte wurde auf 0 zurückgesetzt.'}`,
        miss_you_header: currentPush.miss_you_header || `${(MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultMissYouHeader || 'Wir vermissen dich bei'} ${merchantData?.name || 'uns'}! 👋`,
        miss_you_body: currentPush.miss_you_body || (MERCHANT_DICT as any)[merchantData?.language || merchant?.language || 'de']?.defaultMissYouBody || 'Du warst schon länger nicht mehr da.'
      });
      setCustomerCount(cc || 0);
      const totalEarnedStamps = Math.max(0, (earnStamps || []).reduce((sum: number, s: any) => sum + (Number(s.amount) || 0), 0));
      setEarnCount(totalEarnedStamps);
      setRedeemCount(redeemStamps?.length || 0);
      setRecentActivity(activity || []);
      setCustomers(cust || []);
      setMessages(fetchedMessages || []);

      // 3. New Advanced Analytics
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      // Kunden pro aktuellen Monat
      const newThisMonth = cust ? cust.filter((c: any) => new Date(c.created_at) >= firstDayOfMonth).length : 0;
      setCurrentMonthCustomers(newThisMonth);

      // Wochentag, Uhrzeit & Mitarbeiter Analyse
      const mLang = merchantData?.language || 'de';
      const weekdays = mLang === 'fr'
        ? ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
        : ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
      const weekOrder = mLang === 'fr'
        ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
        : ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
      const weekMap = new Map(weekOrder.map(d => [d, 0]));
      
      const hourMap = new Map();
      for (let i = 8; i <= 22; i++) {
        hourMap.set(`${i}:00`, 0);
      }
      
      const staffMap = new Map();
      if (staffData) staffData.forEach((s: any) => staffMap.set(s.id, { ...s, stampsGiven: 0 }));

      if (earnStamps) {
        earnStamps.forEach((stamp: any) => {
          // Weekday
          const d = new Date(stamp.created_at);
          const dayName = weekdays[d.getDay()];
          weekMap.set(dayName, weekMap.get(dayName) + stamp.amount);

          // Hour
          const hour = d.getHours();
          if (hour >= 8 && hour <= 22) {
            const hKey = `${hour}:00`;
            hourMap.set(hKey, hourMap.get(hKey) + stamp.amount);
          }

          // Staff Ranking
          if (stamp.staff_id && staffMap.has(stamp.staff_id)) {
             staffMap.get(stamp.staff_id).stampsGiven += stamp.amount;
          }
        });
      }

      setWeekdayData(Array.from(weekMap, ([name, count]) => ({ name, count })));
      setHourlyData(Array.from(hourMap, ([name, count]) => ({ name, count })));
      
      // Sort staff by stamps given
      const sortedStaff = Array.from(staffMap.values()).sort((a, b) => b.stampsGiven - a.stampsGiven);
      setStaff(sortedStaff);

      // Liability & Retention
      if (cust && cust.length > 0) {
        const totalPoints = cust.reduce((sum: number, c: any) => sum + (c.points || 0), 0);
        setTotalLiability(totalPoints);
        
        // Customers with points > 0 OR who have redeemed points are considered returning
        const returningCount = cust.filter((c: any) => c.points > 1).length; // simple logic: points > 1 means they came back
        setRetentionRate(Math.round((returningCount / cust.length) * 100));
      } else {
        setTotalLiability(0);
        setRetentionRate(0);
      }

      // Aggregate monthly data for new customers
      const monthMap = new Map();
      const months = mLang === 'fr'
        ? ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc']
        : ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
      
      const today = new Date();
      const last6Months: any[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
        last6Months.push({ key, date: d });
        monthMap.set(key, { newCount: 0 });
      }

      if (cust) {
        const oldestMonth = last6Months[0].date;
        let cumulativeTotal = cust.filter((c: any) => new Date(c.created_at) < oldestMonth).length;

        cust.forEach((c: any) => {
          const date = new Date(c.created_at);
          if (date >= oldestMonth) {
            const key = `${months[date.getMonth()]} ${date.getFullYear()}`;
            if (monthMap.has(key)) {
              monthMap.get(key).newCount += 1;
            }
          }
        });

        const cumulativeData = last6Months.map(m => {
          cumulativeTotal += monthMap.get(m.key).newCount;
          return { name: m.key, count: cumulativeTotal };
        });
        
        setCumulativeMonthlyData(cumulativeData);
        
        // Build regular monthlyData as well for fallback/other charts if needed
        setMonthlyData(last6Months.map(m => ({ name: m.key, count: monthMap.get(m.key).newCount })));
      }

      // Calculate Lifetime Stamps for Top 30 Customers
      if (cust && earnStamps) {
        const customerLifetimeStamps = new Map();
        earnStamps.forEach((stamp: any) => {
           customerLifetimeStamps.set(
              stamp.customer_id, 
              (customerLifetimeStamps.get(stamp.customer_id) || 0) + stamp.amount
           );
        });

        const top = cust.map((c: any) => ({
           ...c,
           lifetimeStamps: customerLifetimeStamps.get(c.id) || 0
        })).sort((a: any, b: any) => b.lifetimeStamps - a.lifetimeStamps).slice(0, 30);
        
        setTopCustomers(top);
      }
      
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    if (!isAuthorized) return;
    const handleFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        fetchData();
      }
    };
    window.addEventListener('focus', handleFocusOrVisible);
    document.addEventListener('visibilitychange', handleFocusOrVisible);
    return () => {
      window.removeEventListener('focus', handleFocusOrVisible);
      document.removeEventListener('visibilitychange', handleFocusOrVisible);
    };
  }, [isAuthorized, slug]);

  // Lock deactivated merchants to billing tab
  useEffect(() => {
    if (merchant && merchant.is_active === false) {
      setActiveTab('billing');
    }
  }, [merchant]);

  const exportToCSV = () => {
    if (customers.length === 0) return;
    const isFr = (merchant?.language || lang) === 'fr';
    const header = isFr
      ? ['ID Client', 'Tampons', 'Inscrit le', 'ID Wallet']
      : ['Kunden-ID', 'Stempel', 'Registriert am', 'Wallet ID'];
    const csvContent = '\uFEFF' + [
      header.join(';'),
      ...customers.map(c => [
        c.id, 
        c.points, 
        new Date(c.created_at).toLocaleString(isFr ? 'fr-FR' : 'de-DE'), 
        c.wallet_object_id || ''
      ].join(';'))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isFr ? 'clients_export' : 'kunden_export'}_${merchant?.name || slug}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStripeReactivate = async (plan: 'silber' | 'gold' | 'custom') => {
    if (!merchant) return;
    setBillingLoading(true);
    setBillingError('');
    try {
      const response = await fetch('/api/stripe/reactivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({
          merchantId: merchant.id,
          plan: plan
        })
      });
      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank');
        setBillingLoading(false);
      } else {
        setBillingError(data.error || (t as any).errUnknown || 'Fehler beim Checkout');
        setBillingLoading(false);
      }
    } catch (err) {
      setBillingError((t as any).errConnection || 'Verbindungsfehler');
      setBillingLoading(false);
    }
  };

  const handleStripePortal = async () => {
    if (!merchant) return;
    setBillingLoading(true);
    setBillingError('');
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ merchantId: merchant.id })
      });
      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank');
        setBillingLoading(false);
      } else {
        setBillingError(data.error || (t as any).errLoad || 'Fehler beim Laden des Kundenportals');
        setBillingLoading(false);
      }
    } catch (err) {
      setBillingError((t as any).errConnection || 'Verbindungsfehler');
      setBillingLoading(false);
    }
  };

  const deleteCustomer = async (customer: any) => {
    setDeleting(true);
    try {
      const response = await fetch('/api/admin/delete-customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ customerId: customer.id })
      });
      const result = await response.json();
      if (result.success) {
        setCustomers(prev => prev.filter(c => c.id !== customer.id));
        setCustomerCount(prev => prev - 1);
        setConfirmDelete(null);
      } else {
        showToast('Fehler beim Löschen: ' + result.error, 'error');
      }
    } catch (err) {
      showToast('Netzwerkfehler beim Löschen', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTitle || !msgBody) return;
    setSendingMsg(true);
    setMsgSuccess('');
    
    try {
      const res = await fetch('/api/wallet/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ slug, header: msgTitle, body: msgBody })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Fehler beim Senden');
      }
      setMsgSuccess((t as any).msgSentSuccess || 'Nachricht erfolgreich an alle Kunden gesendet!');
      setMsgTitle('');
      setMsgBody('');
      fetchData(); // Refresh to get the new message
    } catch (err) {
      console.error(err);
      setMsgSuccess((t as any).msgSentError || 'Fehler beim Senden.');
    } finally {
      setSendingMsg(false);
    }
  };

  const addStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName || !newStaffPin || !merchant) return;
    
    setIsAddingStaff(true);
    try {
      const response = await fetch('/api/admin/add-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ merchantId: merchant.id, name: newStaffName, pin: newStaffPin, password: '2025' })
      });
      const resData = await response.json();
      
      if (!response.ok || !resData.success) {
        showToast(((t as any).errorGeneric || 'Fehler: ') + ' ' + (resData.error || ''), 'error');
      } else if (resData.data) {
        setStaff(prev => [...prev, resData.data[0]]);
        setNewStaffName('');
        setNewStaffPin('');
        setShowStaffModal(false);
      }
    } catch (err: any) {
      showToast(((t as any).errSystem || 'Systemfehler: ') + err.message, 'error');
    } finally {
      setIsAddingStaff(false);
    }
  };

  const deleteStaff = async (id: string) => {
    try {
      const response = await fetch('/api/admin/delete-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ id, password: '2025' })
      });
      const resData = await response.json();
      if (response.ok && resData.success) {
        setStaff(prev => prev.filter(s => s.id !== id));
      } else {
        showToast('Fehler beim Löschen: ' + resData.error, 'error');
      }
    } catch (err: any) {
      showToast(((t as any).errSystem || 'Systemfehler: ') + err.message, 'error');
    }
  };

  const handleDismissAnomaly = (e: any, id: string) => {
    e.stopPropagation();
    const dismissedStr = localStorage.getItem(`dismissed_anomalies_${merchant?.id}`) || '[]';
    let dismissedIds: string[] = [];
    try { dismissedIds = JSON.parse(dismissedStr); } catch (err) {}
    dismissedIds.push(id);
    localStorage.setItem(`dismissed_anomalies_${merchant?.id}`, JSON.stringify(dismissedIds));
    setAnomalies(prev => prev.filter(a => a.id !== id));
  };

  const openCustomer = async (customer: any) => {
    setSelectedCustomer(customer);
    setEditPoints(customer.points);
    setHistoryLoading(true);
    try {
      const response = await fetch('/api/admin/stamp-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ customerId: customer.id })
      });
      const result = await response.json();
      if (result.success) {
        setStampHistory(result.data || []);
      } else {
        setStampHistory([]);
      }
    } catch (err) {
      console.error(err);
      setStampHistory([]);
    }
    setHistoryLoading(false);
  };

  const savePushSettings = async () => {
    setSavingPush(true);
    const normalizedSettings = {
      ...pushSettings,
      welcome_bonus: typeof pushSettings.welcome_bonus === 'number'
        ? pushSettings.welcome_bonus
        : (parseInt(pushSettings.welcome_bonus, 10) || 0)
    };
    try {
      const response = await fetch('/api/merchant/update-push-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({
          merchantId: merchant.id,
          settings: normalizedSettings
        })
      });
      if (response.ok) {
        setPushSettings(normalizedSettings);
        setMerchant((prev: any) => ({
          ...prev,
          push_settings: normalizedSettings
        }));
        showToast('Push-Einstellungen gespeichert!');
      } else {
        showToast((t as any).errSave || 'Fehler beim Speichern.', 'error');
      }
    } catch (err) {
      showToast((t as any).errNetwork || 'Netzwerkfehler.', 'error');
    } finally {
      setSavingPush(false);
    }
  };

  const savePoints = async () => {
    if (editPoints === null || !selectedCustomer) return;
    setSavingPoints(true);
    
    try {
      const response = await fetch('/api/admin/update-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({
          customerId: selectedCustomer.id,
          newPoints: editPoints,
          staffId: localStorage.getItem(`staffId_${slug}`) || null
        })
      });
      
      const result = await response.json();
      
      if (response.ok && result.success) {
        setCustomers(prev => prev.map(c => c.id === selectedCustomer.id ? { ...c, points: editPoints } : c));
        setSelectedCustomer((prev: any) => ({ ...prev, points: editPoints }));
        fetchData();
      } else {
        showToast(((t as any).errUpdate || 'Fehler beim Aktualisieren: ') + (result.error || (t as any).errUnknown || 'Unbekannter Fehler'), 'error');
      }
    } catch (error) {
      showToast((t as any).errNetwork || 'Netzwerkfehler beim Aktualisieren', 'error');
    } finally {
      setSavingPoints(false);
    }
  };

  const exportCSV = () => {
    const isFr = (merchant?.language || lang) === 'fr';
    const header = isFr ? 'ID Client,Tampons,Inscrit le' : 'Kunden-ID,Stempel,Registriert';
    const rows = customers.map((c: any) =>
      `"${c.wallet_object_id}",${c.points},"${new Date(c.created_at).toLocaleDateString(isFr ? 'fr-FR' : 'de-DE')}"`
    );
    const csv = '\uFEFF' + [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isFr ? 'clients' : 'kunden'}_${slug}_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinChangeStatus({ loading: true, error: '', success: '' });
    try {
      const response = await fetch('/api/merchant/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ slug, oldPin, newPin })
      });
      const data = await response.json();
      if (data.success) {
        setPinChangeStatus({ loading: false, error: '', success: 'PIN erfolgreich geändert!' });
        setOldPin('');
        setNewPin('');
      } else {
        setPinChangeStatus({ loading: false, error: data.error || 'Fehler beim Ändern', success: '' });
      }
    } catch (err) {
      setPinChangeStatus({ loading: false, error: (t as any).errNetwork || 'Netzwerkfehler', success: '' });
    }
  };

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#050505]">
        <div className="text-center p-8 bg-[#111] border border-[#333] rounded-3xl max-w-sm mx-4">
          <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">{t.merchantNotFound}</h1>
          <p className="text-gray-400">{t.merchantNotFoundDesc}</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {

    if (preLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-black">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-white/50"></div>
        </div>
      );
    }
    return (
      <main className="min-h-screen flex items-center justify-center p-4" style={{ background: '#050505' }}>
        <div className="w-full max-w-md p-8 rounded-[40px] relative overflow-hidden" style={{ background: 'linear-gradient(145deg, #0A0A0A 0%, #111111 100%)', border: '1px solid rgba(212, 175, 55, 0.15)' }}>
          <div className="text-center mb-8">
            <img src="/Marketif_LOGO_Symbol.png" alt="Marketif" className="h-14 w-auto mx-auto mb-6 opacity-90" style={{ filter: 'brightness(0) invert(1)' }} />
            <h1 className="text-2xl font-bold text-white mb-2">{t.dashboardLogin}</h1>
            <p className="text-white/40 text-sm">{t.enterPasswordFor}<span style={{ color: primaryColor }}>{slug}</span></p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
<style>{`input:focus { border-color: ${primaryColor} !important; }`}</style>
            <div className="relative">
              <input
                type={showLoginPassword ? "text" : "password"}
                value={password}
                disabled={isAccountLocked}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full border rounded-2xl px-6 py-4 text-center text-white outline-none transition-all ${isAccountLocked ? 'opacity-40 border-red-500/30 cursor-not-allowed bg-black/80' : 'bg-black/50 border-white/20 focus:border-white/50'}`}
                placeholder={isAccountLocked ? (lang === 'fr' ? '🔒 Accès verrouillé (5 échecs)' : '🔒 Zugang gesperrt (5 Fehlversuche)') : t.passwordPlaceholder}
                autoFocus={!isAccountLocked}
              />
              {!isAccountLocked && (
                <button 
                  type="button"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                >
                  {showLoginPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              )}
            </div>
            {authError && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center space-y-2.5">
                <p className="font-semibold leading-relaxed">{authError}</p>
                {(isAccountLocked || authError.toLowerCase().includes('gesperrt') || authError.toLowerCase().includes('verrouill')) && (
                  <div className="pt-2 flex flex-col gap-2">
                    {lang === 'fr' ? (
                      <>
                        <a 
                          href={`https://wa.me/212666979312?text=${encodeURIComponent(`Bonjour le support Marketif, notre compte commerçant (${slug}) a été verrouillé après 5 tentatives infructueuses. Veuillez nous envoyer le mot de passe / code PIN pour débloquer l'accès.`)}`}
                          target="_blank" 
                          rel="noreferrer"
                          className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all text-xs shadow-md"
                        >
                          <MessageCircle size={15} /> WhatsApp Support (+212 666-979312)
                        </a>
                        <a 
                          href={`mailto:contact@marketif.ma?subject=${encodeURIComponent(`Compte commerçant verrouillé (${slug})`)}`}
                          className="text-white/60 hover:text-white underline text-[11px]"
                        >
                          contact@marketif.ma
                        </a>
                      </>
                    ) : (
                      <>
                        <a 
                          href={`https://wa.me/4917641932492?text=${encodeURIComponent(`Hallo Marketif Support, unser Händler-Account (${slug}) wurde nach 5 Fehlversuchen gesperrt. Bitte schicken Sie uns das Passwort / die PIN zum Entsperren.`)}`}
                          target="_blank" 
                          rel="noreferrer"
                          className="w-full py-2.5 px-4 bg-[#25D366] hover:bg-[#20bd5a] text-black font-bold rounded-xl flex items-center justify-center gap-2 transition-all text-xs shadow-md"
                        >
                          <MessageCircle size={15} /> WhatsApp Support (+49 176 41932492)
                        </a>
                        <a 
                          href={`mailto:kontakt@marketif.de?subject=${encodeURIComponent(`Händler-Account gesperrt (${slug})`)}`}
                          className="text-white/60 hover:text-white underline text-[11px]"
                        >
                          kontakt@marketif.de
                        </a>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
            <button 
              type="submit" 
              disabled={isAccountLocked}
              className={`w-full py-4 rounded-2xl font-bold uppercase tracking-widest text-black transition-all ${isAccountLocked ? 'opacity-30 cursor-not-allowed bg-gray-500' : 'active:scale-95'}`} 
              style={{ backgroundColor: isAccountLocked ? '#444' : primaryColor }}
            >
              {isAccountLocked ? (lang === 'fr' ? '🔒 Compte verrouillé' : '🔒 Account gesperrt') : (t.loginBtn || 'Anmelden')}
            </button>
          </form>
        </div>
      </main>
    );
  }



  const handle1ClickUpgrade = async () => {
    if (!merchant?.id) return;
    setBillingLoading(true);
    setBillingError('');
    try {
      const res = await fetch('/api/stripe/upgrade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem(`auth_${slug}`)}` },
        body: JSON.stringify({ merchantId: merchant.id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fehler beim Upgrade');
      
      // Reload page to unlock dashboard
      window.location.reload();
    } catch (err: any) {
      setBillingError(err.message || 'Etwas ist schiefgelaufen.');
      setBillingLoading(false);
    }
  };
  if (merchant?.package_type?.toLowerCase() === 'silber') {
    return (
      <main className="min-h-screen flex items-center justify-center p-6" style={{ background: '#050505' }}>
        <div className="w-full max-w-4xl p-8 md:p-10 rounded-[40px] text-center" style={{ background: 'linear-gradient(145deg, #0A0A0A 0%, #111111 100%)', border: '1px solid rgba(212, 175, 55, 0.15)' }}>
          <div className="mx-auto w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mb-6">
            <Lock style={{ color: primaryColor }} size={40} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">{t.dashboardLocked}</h2>
          <p className="text-white/60 mb-8 max-w-2xl mx-auto leading-relaxed">
            {t.silverNoAnalyticsText || 'Als Nutzer des Silber-Pakets hast du keinen Zugriff auf das Analytics-Dashboard.'}
          </p>

          <div className="mb-8 rounded-2xl overflow-hidden border-2 border-white/20 shadow-none mx-auto max-w-2xl relative">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-center pb-6 z-10">
            </div>
            <img src="/dashboard-preview.jpg" alt="Dashboard Preview" className="w-full h-auto" />
          </div>

          <div className="max-w-md mx-auto space-y-4">
            {billingError && (
              <div className="p-3 rounded-xl text-sm bg-red-500/10 text-red-500 border border-red-500/20 mb-4">
                {billingError}
              </div>
            )}
            <button 
              onClick={handle1ClickUpgrade}
              disabled={billingLoading}
              className="block w-full py-4 rounded-2xl font-bold text-black transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3" 
              style={{ backgroundColor: primaryColor }}
            >
              {billingLoading ? <RefreshCw className="animate-spin" size={20} /> : <><Activity size={20} /> Jetzt für +{PRICING.gold.price - PRICING.silber.price}€/Monat auf Gold upgraden</>}
            </button>
            <p className="text-xs text-white/40 mt-3">
              Keine erneuten Einrichtungskosten. Die Differenz für den aktuellen Monat wird automatisch anteilig berechnet und sofort abgebucht.
            </p>
            <button onClick={() => { localStorage.removeItem(`auth_${slug}`); setIsAuthorized(false); }} className="mt-6 block w-full py-3 rounded-xl font-bold text-white/50 border border-white/10 hover:bg-white/5 transition-all text-sm">
              Abmelden
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen p-3 sm:p-6 md:p-8" style={{ background: '#050505' }}>
      <div className="max-w-6xl mx-auto space-y-5 sm:space-y-8 animate-fade-in">
        
        {/* Header */}
        <header className="border-b border-white/10 pb-4 sm:pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img src="/Marketif_LOGO_Symbol.png" alt="Marketif" className="h-8 sm:h-9 w-auto shrink-0" style={{ filter: 'brightness(0) invert(1)' }} />
            <div className="min-w-0">
              <h1 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight truncate">
                {merchant?.name || 'Händler'} <span style={{ color: primaryColor }}>{t.dashboard}</span>
              </h1>
              <p className="text-white/50 mt-0.5 font-medium text-xs sm:text-sm flex items-center gap-1.5 truncate">
                <Settings size={13} className="shrink-0" /> <span className="truncate">{t.mgmtStats}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {!isStandaloneApp && (
              <button
                onClick={handleInstallApp}
                className="px-3 py-2.5 sm:px-3.5 sm:py-3 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 hover:opacity-90 active:scale-95"
                style={{ borderColor: `${primaryColor}55`, backgroundColor: `${primaryColor}18`, color: primaryColor }}
                title={lang === 'fr' ? "Installer le tableau de bord comme application" : "Dashboard als App installieren"}
              >
                <Smartphone size={17} />
                <span className="hidden sm:inline">{lang === 'fr' ? "Installer l'app" : 'App'}</span>
              </button>
            )}
            <button 
              onClick={() => setShowTableStandModal(true)} 
              className="flex-1 sm:flex-none justify-center px-3 py-2.5 sm:px-3.5 sm:py-3 rounded-xl border border-white/10 bg-white/5 text-white/80 hover:bg-white/10 hover:text-white transition-all flex items-center gap-2" 
              title={lang === 'fr' ? "Chevalet de table & Présentoir QR" : "Tischaufsteller & Theken-Display drucken"}
            >
              <Printer size={18} style={{ color: primaryColor }} />
              <span className="text-xs font-bold text-white">{lang === 'fr' ? 'Présentoir' : 'Aufsteller'}</span>
            </button>
            <button onClick={exportCSV} className="p-2.5 sm:p-3 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 transition-all" title={lang === 'fr' ? 'Export CSV' : 'CSV Export'}>
              <Download size={18} />
            </button>
            <button onClick={fetchData} disabled={loading} className="p-2.5 sm:p-3 rounded-xl border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 transition-all" title={lang === 'fr' ? 'Actualiser' : 'Aktualisieren'}>
              <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            <button onClick={() => { localStorage.removeItem(`auth_${slug}`); setIsAuthorized(false); }} className="p-2.5 sm:p-3 rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 hover:bg-red-500/10 transition-all" title={lang === 'fr' ? 'Déconnexion' : 'Abmelden'}>
              <LogOut size={18} />
            </button>
          </div>
        </header>

        {/* iOS PWA Install Tip */}
        {showIosInstallTip && !isStandaloneApp && (
          <div className="p-3.5 sm:p-4 rounded-2xl border flex items-start justify-between gap-3 text-xs sm:text-sm" style={{ backgroundColor: `${primaryColor}12`, borderColor: `${primaryColor}40` }}>
            <div className="flex items-start gap-2.5">
              <Smartphone size={18} className="shrink-0 mt-0.5" style={{ color: primaryColor }} />
              <p className="text-white/90 leading-relaxed">
                {lang === 'fr'
                  ? "Sur iPhone : appuyez sur le bouton Partager en bas de Safari, puis sur « Sur l'écran d'accueil » pour installer votre tableau de bord."
                  : "Auf dem iPhone: Tippe unten in Safari auf das Teilen-Symbol und dann auf „Zum Home-Bildschirm“, um dein Dashboard als App zu installieren."}
              </p>
            </div>
            <button onClick={() => setShowIosInstallTip(false)} className="text-white/40 hover:text-white shrink-0">
              <X size={16} />
            </button>
          </div>
        )}

        {/* Payment Warning Banner */}
        {merchant?.subscription_status === 'payment_failed' && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-start gap-4">
            <AlertTriangle className="shrink-0 mt-0.5" size={20} />
            <div>
              <p className="font-bold text-sm mb-1">{t.billingWarningTitle}</p>
              <p className="text-sm text-red-400/90 leading-relaxed">
                {t.billingWarningDesc ? ( <span dangerouslySetInnerHTML={{ __html: t.billingWarningDesc.replace(/'Abo & Abrechnung'/g, '<strong>"Abo & Abrechnung"</strong>') }} /> ) : null}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        {merchant?.is_active === false && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 font-medium text-sm flex items-center gap-3">
            <AlertTriangle size={20} />
            {t.accountDeactivatedAlert}
          </div>
        )}
        
          {systemNews && (
            <div className="bg-indigo-500/20 border border-indigo-500/50 rounded-xl p-4 flex gap-4 items-start animate-fade-in mb-6">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <Bell size={20} />
              </div>
              <div className="flex-1">
                <h3 className="text-indigo-200 font-bold mb-1">{t.marketifNewsTitle}</h3>
                <p className="text-white/80 text-sm whitespace-pre-line">{systemNews}</p>
              </div>
                <button onClick={() => {
                  localStorage.setItem('dismissed_news', systemNews);
                  setSystemNews('');
                }} className="text-white/40 hover:text-white/80">
                <X size={20} />
              </button>
            </div>
          )}

        <div className="flex gap-1 sm:gap-4 border-b border-white/10 pb-1 overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0">
          <button 
            onClick={() => setActiveTab('overview')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'overview' ? primaryColor : 'transparent', color: activeTab === 'overview' ? primaryColor : undefined } : {}}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><Activity size={15}/> {t.tabOverview}</div>
          </button>
          <button 
            onClick={() => setActiveTab('analytics')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'analytics' ? primaryColor : 'transparent', color: activeTab === 'analytics' ? primaryColor : undefined } : {}}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><BarChart2 size={15}/> {t.tabAnalytics}</div>
          </button>
          <button 
            onClick={() => setActiveTab('marketing')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'marketing' ? primaryColor : 'transparent', color: activeTab === 'marketing' ? primaryColor : undefined } : {}}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><Megaphone size={15}/> {t.tabMarketing}</div>
          </button>
          <button 
            onClick={() => setActiveTab('billing')}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${'border-transparent text-white/40 hover:text-white/70'}`}
            style={{ borderColor: activeTab === 'billing' ? primaryColor : 'transparent', color: activeTab === 'billing' ? primaryColor : undefined }}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><CreditCard size={15}/> {t.tabBilling}</div>
          </button>
          <button
            onClick={() => setActiveTab('push')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'push' ? primaryColor : 'transparent', color: activeTab === 'push' ? primaryColor : undefined } : {}}
          >
            {t.tabPush}
          </button>
          <button 
            onClick={() => setActiveTab('qrcodes')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'qrcodes' ? primaryColor : 'transparent', color: activeTab === 'qrcodes' ? primaryColor : undefined } : {}}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><Download size={15}/> {t.tabQr}</div>
          </button>
          <button 
            onClick={() => setActiveTab('security')}
            disabled={merchant?.is_active === false}
            className={`pb-3 px-2.5 sm:px-2 font-medium text-xs sm:text-sm border-b-2 transition-all whitespace-nowrap shrink-0 ${merchant?.is_active === false ? 'opacity-50 cursor-not-allowed border-transparent text-white/20' : 'border-transparent text-white/40 hover:text-white/70'}`}
            style={merchant?.is_active !== false ? { borderColor: activeTab === 'security' ? primaryColor : 'transparent', color: activeTab === 'security' ? primaryColor : undefined } : {}}
          >
            <div className="flex items-center gap-1.5 sm:gap-2"><Lock size={15}/> {t.tabSecurity}</div>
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2.5 sm:gap-4 mb-2.5 sm:mb-4">
                  <div className="p-2 sm:p-3 bg-blue-500/10 rounded-xl sm:rounded-2xl border border-blue-500/20 shrink-0"><Users size={18} className="text-blue-500 sm:w-[22px] sm:h-[22px]" /></div>
                  <h2 className="text-white/60 font-medium text-xs sm:text-sm leading-tight">{t.activeCards}</h2>
                </div>
                <p className="text-2xl sm:text-4xl font-black text-white">{customerCount}</p>
              </div>
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2.5 sm:gap-4 mb-2.5 sm:mb-4">
                  <div className="p-2 sm:p-3 bg-purple-500/10 rounded-xl sm:rounded-2xl border border-purple-500/20 shrink-0"><UserPlus size={18} className="text-purple-500 sm:w-[22px] sm:h-[22px]" /></div>
                  <h2 className="text-white/60 font-medium text-xs sm:text-sm leading-tight">{t.customersThisMonth}</h2>
                </div>
                <p className="text-2xl sm:text-4xl font-black text-white">{currentMonthCustomers}</p>
              </div>
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2.5 sm:gap-4 mb-2.5 sm:mb-4">
                  <div className="p-2 sm:p-3 bg-green-500/10 rounded-xl sm:rounded-2xl border border-green-500/20 shrink-0"><Award size={18} className="text-green-500 sm:w-[22px] sm:h-[22px]" /></div>
                  <h2 className="text-white/60 font-medium text-xs sm:text-sm leading-tight">{t.stampsCollected}</h2>
                </div>
                <p className="text-2xl sm:text-4xl font-black text-white">{earnCount}</p>
              </div>
              <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div className="flex items-center gap-2.5 sm:gap-4 mb-2.5 sm:mb-4">
                  <div className="p-2 sm:p-3 rounded-xl sm:rounded-2xl shrink-0" style={{ background: `${primaryColor}1A`, border: `1px solid ${primaryColor}33` }}><Gift size={18} style={{ color: primaryColor }} className="sm:w-[22px] sm:h-[22px]" /></div>
                  <h2 className="text-white/60 font-medium text-xs sm:text-sm leading-tight">{t.rewardsGiven}</h2>
                </div>
                <p className="text-2xl sm:text-4xl font-black text-white">{redeemCount}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
              {/* Left Column: Customers */}
              <div className="lg:col-span-2 space-y-5 sm:space-y-8">
                <div className="rounded-2xl sm:rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="p-4 sm:p-6 border-b border-white/5 flex items-center gap-3">
                    <CreditCard size={18} className="text-white/60 shrink-0" />
                    <h2 className="text-base sm:text-lg font-bold text-white">{t.customerCards}</h2>
                    <span className="ml-auto text-xs text-white/40 font-medium whitespace-nowrap">{customerCount} {t.total}</span>
                  </div>
                  {/* Search & Export */}
                  <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-white/5 flex flex-col sm:flex-row gap-2.5 sm:gap-3">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      placeholder={t.searchCustomerIdPlaceholder}
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl sm:rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-all font-mono"
                    />
                    <button
                      onClick={exportCSV}
                      className="px-4 py-2.5 sm:py-3 bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl text-white/80 text-sm font-medium hover:bg-white/10 transition-colors flex items-center justify-center gap-2 shrink-0"
                    >
                      <Download size={16} /> {t.exportCsv}
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] text-left border-collapse">
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)' }} className="text-white/50 text-xs uppercase tracking-wider">
                          <th className="p-4 font-medium">{t.customerId}</th>
                          <th className="p-4 font-medium">{t.stamps}</th>
                          <th className="p-4 font-medium">{t.progress}</th>
                          <th className="p-4 font-medium"></th>
                        </tr>
                      </thead>
                      <tbody>
                        {customers
                          .filter((c: any) =>
                            !searchQuery || c.wallet_object_id?.toLowerCase().includes(searchQuery.toLowerCase())
                          )
                          .map((customer: any) => {
                          const pct = Math.round((customer.points / (merchant?.stamp_goal || 9)) * 100);
                          return (
                            <tr key={customer.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors cursor-pointer" onClick={() => openCustomer(customer)}>
                              <td className="p-4">
                                <span className="font-mono text-xs text-white/70 bg-white/5 px-2 py-1 rounded-lg">
                                  {customer.wallet_object_id?.substring(0, 14)}...
                                </span>
                              </td>
                              <td className="p-4 text-white font-bold">{customer.points} <span className="text-white/20">/ {merchant?.stamp_goal || 9}</span></td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden min-w-[60px]">
                                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: primaryColor }} />
                                  </div>
                                  <span className="text-[10px] text-white/30">{pct}%</span>
                                </div>
                              </td>
                              <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                                <button onClick={() => setConfirmDelete(customer)} className="p-2 rounded-lg text-red-500/60 bg-red-500/10 hover:text-red-500 hover:bg-red-500/20 transition-all">
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right Column: Staff & Activity */}
              <div className="space-y-8">
                {/* Staff Management */}
                <div className="rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Users size={20} className="text-white/60" />
                      <h2 className="text-lg font-bold text-white">{t.staffPins}</h2>
                    </div>
                    <button onClick={() => setShowStaffModal(true)} className="p-2 rounded-lg bg-white/5 text-white/60 hover:bg-white/10 transition-all">
                      <UserPlus size={18} />
                    </button>
                  </div>
                  <div className="p-4 space-y-3">
                    {staff.map((s: any, idx: number) => (
                      <div key={s.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/5 relative overflow-hidden">
                        {idx === 0 && s.stampsGiven > 0 && <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-yellow-500 to-transparent opacity-20" />}
                        <div className="flex items-center gap-3">
                          {idx === 0 && s.stampsGiven > 0 ? <span className="text-xl">🏆</span> : <span className="text-xl text-white/20">{idx + 1}.</span>}
                          <div>
                            <p className="text-sm font-bold text-white flex items-center gap-2">{s.name}</p>
                            <p className="text-xs font-mono text-white/80 tracking-[0.2em]">{s.pin}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-sm font-bold text-white">{s.stampsGiven || 0}</p>
                            <p className="text-[10px] text-white/40 uppercase tracking-widest">{t.stamps}</p>
                          </div>
                          <button onClick={() => deleteStaff(s.id)} className="p-2 rounded-lg text-red-500/60 bg-red-500/10 hover:text-red-500 hover:bg-red-500/20 transition-all">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                    {staff.length === 0 && <p className="text-center py-4 text-white/20 text-sm italic">{t.noStaffCreated}</p>}
                  </div>
                </div>
                {/* Anomalies (Fraud Detection) */}
                {anomalies.length > 0 && (
                  <div className="rounded-3xl overflow-hidden border border-red-500/20 bg-red-500/5">
                    <div className="p-6 border-b border-red-500/10 flex items-center gap-3 bg-red-500/10">
                      <AlertTriangle size={20} className="text-red-500" />
                      <h2 className="text-lg font-bold text-red-500">{(t as any).anomaliesTitle || 'Auffällige Aktivitäten'}</h2>
                    </div>
                    <div className="p-4 space-y-4 max-h-[350px] overflow-y-auto">
                      {anomalies.map((a: any) => {
                        const s = staff.find((x:any) => x.id === a.staff_id);
                        return (
                          <div 
                            key={a.id} 
                            onClick={() => {
                              const customer = customers.find((x:any) => x.wallet_object_id === a.customer_id || x.id === a.customer_id);
                              if (customer) openCustomer(customer);
                            }}
                            className="flex items-start justify-between gap-3 p-3 bg-black/40 rounded-xl border border-red-500/10 cursor-pointer hover:border-red-500/30 transition-all group"
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-1 w-2 h-2 rounded-full shrink-0 bg-red-500 animate-pulse" />
                              <div>
                                <p className="text-xs text-white/90">
                                  {a.type === 'HIGH_AMOUNT' && ((t as any).anomalyHighAmount ? (t as any).anomalyHighAmount.replace('{amount}', a.amount) : <><span className="font-bold text-red-400">Verdächtige Aktivität:</span> Einem Kunden wurden +{a.amount} Stempel innerhalb weniger Minuten vergeben.</>)}
                                </p>
                                <div className="mt-1 flex flex-wrap gap-2 text-[10px] text-white/40">
                                  <span className="bg-white/5 px-2 py-0.5 rounded">{(t as any).anomalyLastScan || 'Letzter Scan: '}{new Date(a.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'de-DE')}</span>
                                  {s && <span className="bg-white/5 px-2 py-0.5 rounded flex items-center gap-1"><Users size={10}/> {s.name} (PIN: {s.pin})</span>}
                                  {a.customer_id && <span className="bg-white/5 px-2 py-0.5 rounded flex items-center gap-1">👤 {(t as any).customer || 'Kunde'}: {a.customer_id.substring(0, 8)}</span>}
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={(e) => handleDismissAnomaly(e, a.id)}
                              className="text-white/20 hover:text-white/60 p-1 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                              title="Ignorieren"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        );
                      })}
                      <p className="text-[10px] text-white/40 text-center italic mt-2">
                        {(t as any).anomalyHint || 'Hinweis: Das System schlägt Alarm, sobald ein einzelner Kunde insgesamt 4 oder mehr Stempel innerhalb von 5 Minuten erhält.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Recent Activity */}
                <div className="rounded-3xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="p-6 border-b border-white/5 flex items-center gap-3">
                    <Activity size={20} className="text-white/60" />
                    <h2 className="text-lg font-bold text-white">{t.activity}</h2>
                  </div>
                  <div className="p-4 space-y-4">
                    {recentActivity.map((a: any) => (
                      <div key={a.id} className="flex items-start gap-3">
                        <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${a.type === 'earn' ? 'bg-green-500' : a.type === 'correction' ? 'bg-blue-500' : 'bg-yellow-500'}`} />
                        <div>
                          <p className="text-xs text-white/70">
                            <span className="font-bold">
                              {a.type === 'earn' 
                                ? `+${a.amount} ${t.stamps}` 
                                : a.type === 'correction' 
                                  ? `${a.amount > 0 ? '+' : ''}${a.amount} ${t.stamps}` 
                                  : t.rewardRedeemedText}
                            </span>
                          </p>
                          <p className="text-[10px] text-white/30">{new Date(a.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'de-DE')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <BarChart2 size={20} style={{ color: primaryColor }} />
                <h2 className="text-lg font-bold text-white">{t.stampsByWeekday}</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={weekdayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#111', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '12px' }}
                      itemStyle={{ color: primaryColor }}
                    />
                    <Line type="monotone" dataKey="count" name={t.stampsGiven} stroke={primaryColor} strokeWidth={3} dot={{ r: 4, fill: primaryColor, strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Clock size={20} className="text-purple-500" />
                <h2 className="text-lg font-bold text-white">{t.peakHours}</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#111', border: '1px solid rgba(168, 85, 247, 0.3)', borderRadius: '12px' }}
                      itemStyle={{ color: '#a855f7' }}
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    />
                    <Bar dataKey="count" name={t.stamps} fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Activity size={20} className="text-blue-500" />
                <h2 className="text-lg font-bold text-white">{t.totalCustomersPerMonth}</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={cumulativeMonthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#111', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '12px' }}
                      itemStyle={{ color: '#3b82f6' }}
                    />
                    <Line type="monotone" dataKey="count" name={t.totalCustomers} stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <UserPlus size={20} className="text-orange-500" />
                <h2 className="text-lg font-bold text-white">{t.newCustomersPerMonth}</h2>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: '#111', border: '1px solid rgba(249, 115, 22, 0.3)', borderRadius: '12px' }}
                      itemStyle={{ color: '#f97316' }}
                    />
                    <Bar dataKey="count" name={t.newCustomers} fill="#f97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="p-6 rounded-3xl lg:col-span-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Users size={20} className="text-green-500" />
                <h2 className="text-lg font-bold text-white">{t.top30Customers}</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr style={{ background: 'rgba(255,255,255,0.03)' }} className="text-white/50 text-xs uppercase tracking-wider">
                      <th className="p-4 font-medium w-16">{t.rank}</th>
                      <th className="p-4 font-medium">{t.customerId}</th>
                      <th className="p-4 font-medium text-right">{t.lifetimeStampsTitle}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topCustomers.map((c: any, idx: number) => (
                      <tr key={c.id} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors cursor-pointer" onClick={() => openCustomer(c)}>
                        <td className="p-4 text-white/50 font-mono text-xs">{idx + 1}.</td>
                        <td className="p-4">
                          <span className="font-mono text-xs text-white/70 bg-white/5 px-2 py-1 rounded-lg">
                            {c.wallet_object_id?.substring(0, 14)}...
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-400 font-bold text-sm rounded-lg border border-green-500/20">
                            {c.lifetimeStamps} {t.scans}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {topCustomers.length === 0 && <p className="text-center text-white/40 text-sm py-8">{t.noDataAvailable}</p>}
              </div>
            </div>
            </div>
          </div>
        )}

        {/* MARKETING TAB */}
        {activeTab === 'marketing' && (
          <div className="space-y-6 max-w-2xl">
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Megaphone size={20} style={{ color: primaryColor }} />
                <h2 className="text-lg font-bold text-white">{t.messageToAllCustomers}</h2>
              </div>
              <p className="text-sm text-white/50 mb-6">
                {t.pushNotificationDesc}
              </p>
              
              <form onSubmit={handleSendMessage} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">{t.messageTitle}</label>
                  <input
                    type="text"
                    value={msgTitle}
                    onChange={e => setMsgTitle(e.target.value)}
                    placeholder={t.messageTitlePlaceholder}
                    required
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/50 transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">{t.content}</label>
                  <textarea
                    value={msgBody}
                    onChange={e => setMsgBody(e.target.value)}
                    placeholder={t.messageContentPlaceholder}
                    required
                    rows={4}
                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-white/50 transition-all text-sm resize-none"
                  />
                </div>
                
                {msgSuccess && (
                  <div className={`p-3 rounded-xl text-sm text-center ${msgSuccess.includes('Fehler') ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}>
                    {msgSuccess}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={sendingMsg}
                  className="w-full mt-2 py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-black disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                  style={{ backgroundColor: primaryColor }}
                >
                  {sendingMsg ? <RefreshCw className="animate-spin" size={20} /> : <><Send size={20} /> {t.sendMessage}</>}
                </button>
              </form>
            </div>

            {/* Sent Messages History */}
            <div className="p-6 rounded-3xl mt-8" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Clock size={20} className="text-white/60" />
                <h2 className="text-lg font-bold text-white">{t.sentMessages}</h2>
              </div>
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <p className="text-sm text-white/40 italic">{t.noMessagesSent}</p>
                ) : (
                  messages.map((msg: any) => (
                    <div key={msg.id} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-white text-sm">{msg.header}</h3>
                        <span className="text-[10px] text-white/40">{new Date(msg.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'de-DE')}</span>
                      </div>
                      <p className="text-sm text-white/70 whitespace-pre-wrap">{msg.body}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === 'billing' && (
          <div className="space-y-6 max-w-2xl">
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <CreditCard size={20} style={{ color: primaryColor }} />
                <h2 className="text-lg font-bold text-white">{t.billingAndSubscription}</h2>
              </div>
              
              {billingError && (
                <div className="p-3 mb-6 rounded-xl text-sm bg-red-500/10 text-red-500 border border-red-500/20">
                  {billingError}
                </div>
              )}

              {merchant?.is_active === false ? (
                <>
                  <p className="text-sm text-white/70 mb-6">
                    {t.subscriptionWas} <span className="text-red-500 font-bold">{t.lockedOrExpired}</span>{t.updatePaymentMethod}
                  </p>
                  <button 
                    onClick={() => handleStripeReactivate(merchant.package_type || 'silber')}
                    disabled={billingLoading}
                    className="w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-black disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95 bg-white/10 hover:bg-white/20"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {billingLoading ? <RefreshCw className="animate-spin" size={20} /> : t.reactivateSubscriptionStripe}
                  </button>
                </>
              ) : merchant?.subscription_status === 'active' || merchant?.subscription_status === 'cancels_at_period_end' ? (
                <>
                  {merchant?.subscription_status === 'cancels_at_period_end' ? (
                    <p className="text-sm text-white/70 mb-6">
                      {t.subscriptionIs} <span className="text-yellow-500 font-bold">{t.cancelled}</span>{t.activeUntil} <span className="font-bold text-white">{merchant.current_period_end ? new Date(merchant.current_period_end).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'de-DE') : t.endOfBillingPeriod}</span>{t.reactivateAnytime}
                    </p>
                  ) : merchant?.stripe_subscription_id === 'manual_invoice' ? (
                    merchant?.current_period_end && new Date(merchant.current_period_end).getTime() < Date.now() ? (
                      <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
                        <p className="text-sm text-red-400 font-bold mb-1">
                          ⚠️ {merchant.language === 'fr' ? 'Abonnement expiré depuis le ' : 'Abonnement abgelaufen seit dem '}
                          <span className="text-white underline">{new Date(merchant.current_period_end).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'de-DE')}</span>
                        </p>
                        <p className="text-xs text-white/60">
                          {merchant.language === 'fr'
                            ? 'Veuillez renouveler votre facture manuelle ou passer au paiement automatique Stripe pour continuer à utiliser votre programme de fidélité.'
                            : 'Bitte verlängere deine manuelle Rechnung oder wechsle zur automatischen Stripe-Zahlung, um deine Kundenkarte weiterhin uneingeschränkt zu nutzen.'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-white/70 mb-6">
                        {t.subscriptionIs} <span className="text-green-500 font-bold">{t.active}</span> {lang === 'fr' ? "jusqu'au" : 'bis zum'} <span className="font-bold text-white">{merchant.current_period_end ? new Date(merchant.current_period_end).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'de-DE') : t.endOfBillingPeriod}</span>{t.manualInvoiceBilling}
                      </p>
                    )
                  ) : (
                    <p className="text-sm text-white/70 mb-6">
                      {t.subscriptionIs} <span className="text-green-500 font-bold">{t.active}</span>{t.manageInPortal}
                    </p>
                  )}
                  {merchant?.stripe_subscription_id && merchant?.stripe_subscription_id !== 'manual_invoice' ? (
                    <button 
                      onClick={handleStripePortal}
                      disabled={billingLoading}
                      className="w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-black disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {billingLoading ? <RefreshCw className="animate-spin" size={20} /> : <><ExternalLink size={20} /> {t.openStripePortal}</>}
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleStripeReactivate(merchant.package_type || 'silber')}
                      disabled={billingLoading}
                      className="w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95 bg-white/10 hover:bg-white/20"
                    >
                      {billingLoading ? <RefreshCw className="animate-spin" size={20} /> : t.switchToAutoPayment}
                    </button>
                  )}
                </>
              ) : (
                <>
                  {merchant?.package_type === 'custom' ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-white/70 mb-4">
                        {t.customSubscriptionCurrently} <span className="text-red-500 font-bold">{t.cancelled}</span>.
                      </p>
                      {merchant?.custom_price ? (
                        <button 
                          onClick={() => handleStripeReactivate('custom')}
                          disabled={billingLoading}
                          className="w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold text-black disabled:opacity-50 transition-all hover:scale-[1.02] active:scale-95"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {billingLoading ? <RefreshCw className="animate-spin" size={20} /> : <><CreditCard size={20} /> {t.reactivateSubscriptionPrefix} {merchant.custom_price}{t.perMonthSuffix}</>}
                        </button>
                      ) : (
                        <a href={lang === 'fr' ? 'mailto:contact@marketif.ma' : 'mailto:kontakt@marketif.de'} className="inline-block w-full py-4 rounded-xl font-bold text-center text-black transition-all hover:scale-[1.02] active:scale-95" style={{ backgroundColor: primaryColor }}>
                          {lang === 'fr' ? 'Contacter le support' : 'Support kontaktieren'}
                        </a>
                      )}
                    </div>
                  ) : (!merchant?.package_type) ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-white/70 mb-4">
                        {t.subCurrently} <span className="text-red-500 font-bold">{t.cancelled}</span>.
                      </p>
                      <a href={lang === 'fr' ? 'mailto:contact@marketif.ma' : 'mailto:kontakt@marketif.de'} className="inline-block w-full py-4 rounded-xl font-bold text-center text-black transition-all hover:scale-[1.02] active:scale-95" style={{ backgroundColor: primaryColor }}>
                        {lang === 'fr' ? 'Contacter le support' : 'Support kontaktieren'}
                      </a>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm text-white/70 mb-6">
                        {t.subCurrently} <span className="text-red-500 font-bold">{t.cancelled}</span>. Wähle ein Paket, um dein Abo zu reaktivieren (keine erneuten Einrichtungskosten).
                      </p>
                      <div className="grid grid-cols-2 gap-4">
                        <button 
                          onClick={() => handleStripeReactivate('silber')}
                          disabled={billingLoading}
                          className="p-4 rounded-xl text-left border transition-all hover:scale-[1.02] active:scale-95"
                          style={{ background: 'rgba(176,176,176,0.1)', borderColor: 'rgba(176,176,176,0.5)' }}
                        >
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#B0B0B0] mb-1">{t.silver}</p>
                          <p className="text-2xl font-bold text-white mb-2">49€<span className="text-sm text-white/50 font-normal">{t.perMonth}</span></p>
                          <div className="flex items-center gap-2 text-sm text-[#B0B0B0] mt-4 font-bold">
                            {billingLoading ? <RefreshCw className="animate-spin" size={16} /> : <><CreditCard size={16} /> {t.reactivate}</>}
                          </div>
                        </button>
                        <button 
                          onClick={() => handleStripeReactivate('gold')}
                          disabled={billingLoading}
                          className="p-4 rounded-xl text-left border transition-all hover:scale-[1.02] active:scale-95 relative overflow-hidden"
                          style={{ background: 'rgba(212,175,55,0.1)', borderColor: 'rgba(212,175,55,0.5)' }}
                        >
                          <p className="text-[10px] font-bold uppercase tracking-wider text-white/80 mb-1">{t.gold}</p>
                          <p className="text-2xl font-bold text-white mb-2">89€<span className="text-sm text-white/50 font-normal">{t.perMonth}</span></p>
                          <div className="flex items-center gap-2 text-sm text-white/80 mt-4 font-bold">
                            {billingLoading ? <RefreshCw className="animate-spin" size={16} /> : <><CreditCard size={16} /> {t.reactivate}</>}
                          </div>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Push Settings Tab */}
        {activeTab === 'push' && (
          <div className="space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-white mb-2">{t.customizePushMessages}</h2>
              <p className="text-white/60 text-sm mb-6">{t.pushMessagesDesc}</p>

              <div className="space-y-8">
                {/* Welcome Bonus */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <Star className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{(t as any).welcomeBonusTitle || 'Willkommens-Bonus'}</h3>
                      <p className="text-xs text-white/50">{(t as any).welcomeBonusDesc || 'Start-Stempel für neue Kunden'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{(t as any).bonusStampsLabel || 'Anzahl der Gratis-Stempel'}</label>
                      <input 
                        type="number" 
                        min="0"
                        max={(merchant?.stamp_goal || 9) - 1}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-white/50"
                        value={pushSettings.welcome_bonus ?? 0}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : parseInt(e.target.value, 10);
                          setPushSettings({
                            ...pushSettings,
                            welcome_bonus: val === '' ? '' : (isNaN(val as number) ? 0 : Math.max(0, val as number))
                          });
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Hero Image */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Star className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{(t as any).heroImageTitle || 'Kundenkarten-Design (Hintergrundbild)'}</h3>
                      <p className="text-xs text-white/50">{(t as any).heroImageDesc || 'Lade ein Titelbild für Apple/Google Wallet hoch'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-2">{(t as any).heroImageUpload || 'Bild hochladen'}</label>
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
                                const maxSize = 800;
                                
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
                                  const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                                  setPushSettings({...pushSettings, hero_image: dataUrl});
                                }
                              };
                              img.src = event.target?.result as string;
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-white/50"
                      />
                      {pushSettings.hero_image && (
                        <div className="mt-4">
                          <img src={pushSettings.hero_image} alt="Hero Preview" className="w-full max-h-32 object-cover rounded-lg border border-white/20" />
                          <button 
                            type="button"
                            onClick={() => {
                              const newSettings = {...pushSettings};
                              delete newSettings.hero_image;
                              setPushSettings(newSettings);
                            }}
                            className="text-red-400 text-xs mt-2 hover:underline"
                          >
                            Bild entfernen
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stamp Message */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{t.whenStamping}</h3>
                      <p className="text-xs text-white/50">{t.sentWhen1to8Stamps?.replace('8', ((merchant?.stamp_goal || 9) - 1).toString())}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.title}</label>
                      <input 
                        type="text" 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50"
                        placeholder={`{points}${((MERCHANT_DICT as any)[merchant?.language || 'de']?.defaultStampHeader1 || ' von 9 Stempeln ').replace('9', (merchant?.stamp_goal || 9).toString())} ${merchant?.stamp_symbol || '✨'}`}
                        value={pushSettings.stamp_header || ''}
                        onChange={(e) => setPushSettings({...pushSettings, stamp_header: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.pushMessage}</label>
                      <textarea 
                        value={pushSettings.stamp_body || ''}
                        onChange={(e) => setPushSettings({...pushSettings, stamp_body: e.target.value})}
                        placeholder={t.stampBodyPlaceholder} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50 min-h-[80px]" 
                      />
                    </div>
                  </div>
                </div>

                {/* Reward Ready Message */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center">
                      <Gift className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{t.rewardReached?.replace('9', (merchant?.stamp_goal || 9).toString())}</h3>
                      <p className="text-xs text-white/50">{t.sentWhenCardFull}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.title}</label>
                      <input 
                        type="text" 
                        value={pushSettings.reward_header || ''}
                        onChange={(e) => setPushSettings({...pushSettings, reward_header: e.target.value})}
                        placeholder="Belohnung bereit! ✨" 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.pushMessage}</label>
                      <textarea 
                        value={pushSettings.reward_body || ''}
                        onChange={(e) => setPushSettings({...pushSettings, reward_body: e.target.value})}
                        placeholder={t.rewardBodyPlaceholder} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50 min-h-[80px]" 
                      />
                    </div>
                  </div>
                </div>

                {/* Redeem Message */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                      <LogOut className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{t.rewardRedeemed}</h3>
                      <p className="text-xs text-white/50">{t.sentWhenCardReset}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.title}</label>
                      <input 
                        type="text" 
                        value={pushSettings.redeem_header || ''}
                        onChange={(e) => setPushSettings({...pushSettings, redeem_header: e.target.value})}
                        placeholder={`${MERCHANT_DICT[(merchant?.language || merchant?.language || 'de') as keyof typeof MERCHANT_DICT]?.redeemHeader || 'Prämie eingelöst! '}`} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.pushMessage}</label>
                      <textarea 
                        value={pushSettings.redeem_body || ''}
                        onChange={(e) => setPushSettings({...pushSettings, redeem_body: e.target.value})}
                        placeholder={t.redeemBodyPlaceholder} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50 min-h-[80px]" 
                      />
                    </div>
                  </div>
                </div>

                {/* We Miss You Message */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Clock className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{t.customerReactivation}</h3>
                      <p className="text-xs text-white/50">{t.sentWhenNoStamp30Days?.replace('30', (pushSettings.we_miss_you_days || 30).toString()) || `Wird versendet, wenn der Kunde ${pushSettings.we_miss_you_days || 30} Tage keinen Stempel erhalten hat.`}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-white/60 mb-1">{t.daysUntilReminder || 'Tage bis zur Erinnerung (Standard: 30)'}</label>
                      <input 
                        type="number" 
                        min="1"
                        max="365"
                        value={pushSettings.we_miss_you_days || 30}
                        onChange={(e) => setPushSettings({...pushSettings, we_miss_you_days: parseInt(e.target.value) || 30})}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white outline-none focus:border-white/50" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.title}</label>
                      <input 
                        type="text" 
                        value={pushSettings.miss_you_header || ''}
                        onChange={(e) => setPushSettings({...pushSettings, miss_you_header: e.target.value})}
                        placeholder={`Wir vermissen dich bei ${merchant?.name || 'uns'}! 👋`}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50" 
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/60 mb-1">{t.pushMessage}</label>
                      <textarea 
                        value={pushSettings.miss_you_body || ''}
                        onChange={(e) => setPushSettings({...pushSettings, miss_you_body: e.target.value})}
                        placeholder={t.missYouBodyPlaceholder} 
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white placeholder-white/30 outline-none focus:border-white/50 min-h-[80px]" 
                      />
                    </div>
                  </div>
                </div>

                {/* Location Message (Info only) */}
                <div className="p-5 bg-black/40 rounded-xl border border-white/5 space-y-4 opacity-75">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center">
                      <Megaphone className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-medium">{t.locationReminder}</h3>
                      <p className="text-xs text-white/50">{t.sentWhenNearStore}</p>
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded p-3 text-sm text-white/70">
                    <p>{t.thisNotificationIs} <strong>{t.autoByWallets}</strong> {t.generatedWhenNear}</p>
                    <p className="mt-2 text-xs text-white/50">{t.locationReminderNote}</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/10 flex justify-end">
                <button
                  onClick={savePushSettings}
                  disabled={savingPush}
                  className="px-6 py-2.5 bg-white/20 hover:bg-white/30 text-black font-semibold rounded-lg transition-colors flex items-center gap-2"
                  style={{ backgroundColor: merchant.primary_color || '#D4AF37', color: '#000' }}
                >
                  {savingPush ? (
                    <span className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {t.saveSettings}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QR CODES TAB */}
        {activeTab === 'qrcodes' && (
          <div className="space-y-6">
            {/* Table Stand Feature Card (Compact & Sleek) */}
            <div 
              className="p-5 sm:p-6 rounded-3xl relative overflow-hidden border transition-all bg-white/[0.02]"
              style={{ borderColor: 'rgba(255,255,255,0.08)' }}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-3.5">
                  <div 
                    className="p-2.5 rounded-xl border shadow font-bold shrink-0"
                    style={{ backgroundColor: `${primaryColor}1A`, borderColor: `${primaryColor}33`, color: primaryColor }}
                  >
                    <Printer size={20} />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {lang === 'fr' ? 'Chevalets de Table & Présentoirs' : 'Druckfertige Tischaufsteller & Theken-Displays'}
                    </h3>
                    <p className="text-xs text-white/50 mt-0.5 max-w-lg leading-normal">
                      {lang === 'fr' 
                        ? 'Générez en 1 clic des chevalets pliables ou fiches A6/A5 avec votre logo, numéro de table et QR code.'
                        : 'Erstelle mit 1 Klick druckfertige Tischaufsteller (A6, A5 oder faltbare A4 Tischzelte) mit deinem Logo & Treue-QR-Code.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTableStandModal(true)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl font-bold text-black transition-all hover:scale-105 active:scale-95 shadow-md flex items-center justify-center gap-2 text-xs whitespace-nowrap shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Printer size={15} />
                  <span>{lang === 'fr' ? 'Imprimer les présentoirs' : 'Tischaufsteller drucken'}</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Download size={20} style={{ color: primaryColor }} />
                <h2 className="text-lg font-bold text-white">{t.downloadQrCodesTitle}</h2>
              </div>
              <p className="text-white/60 text-sm mb-8">
                {t.qrCodesDesc}
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Customer QR */}
                <div className="p-6 rounded-2xl flex flex-col items-center text-center" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h3 className="text-white font-bold mb-2">{t.qrForCustomers}</h3>
                  <p className="text-white/40 text-xs mb-6">{t.qrCustomerSub}</p>
                  
                  <div className="w-48 h-48 bg-white p-2 rounded-xl mb-6">
                    <img src={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/join/' + slug)}`} alt="Customer QR Code" className="w-full h-full object-contain" />
                  </div>
                  
                  <a href={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/join/' + slug)}`} download={`marketif_treue_karte_${slug}.png`} className="w-full py-3 rounded-xl border border-white/10 text-white/80 hover:bg-white/5 transition-all flex items-center justify-center gap-2 text-sm font-medium">
                    <Download size={16} /> {t.qrAsPng}
                  </a>
                  <p className="text-xs text-white/30 mt-4 break-all">https://treue.marketif.de/join/{slug}</p>
                </div>

                {/* Staff QR */}
                <div className="p-6 rounded-2xl flex flex-col items-center text-center" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h3 className="text-white font-bold mb-2">{t.qrForStaff}</h3>
                  <p className="text-white/40 text-xs mb-6">{t.qrStaffSub}</p>
                  
                  <div className="w-48 h-48 bg-white p-2 rounded-xl mb-6">
                    <img src={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/' + slug)}`} alt="Scanner QR Code" className="w-full h-full object-contain" />
                  </div>
                  
                  <a href={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/' + slug)}`} download={`marketif_scanner_${slug}.png`} className="w-full py-3 rounded-xl border border-white/10 text-white/80 hover:bg-white/5 transition-all flex items-center justify-center gap-2 text-sm font-medium">
                    <Download size={16} /> {t.qrAsPng}
                  </a>
                  <p className="text-xs text-white/30 mt-4 break-all">https://treue.marketif.de/{slug}</p>
                </div>

                {/* Dashboard QR */}
                <div className="p-6 rounded-2xl flex flex-col items-center text-center" style={{ background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <h3 className="text-white font-bold mb-2">{t.qrForDashboard}</h3>
                  <p className="text-white/40 text-xs mb-6">{t.qrDashboardSub}</p>
                  
                  <div className="w-48 h-48 bg-white p-2 rounded-xl mb-6">
                    <img src={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/dashboard/' + slug)}`} alt="Dashboard QR Code" className="w-full h-full object-contain" />
                  </div>
                  
                  <a href={`/api/qr-code?text=${encodeURIComponent('https://treue.marketif.de/dashboard/' + slug)}`} download={`marketif_dashboard_${slug}.png`} className="w-full py-3 rounded-xl border border-white/10 text-white/80 hover:bg-white/5 transition-all flex items-center justify-center gap-2 text-sm font-medium">
                    <Download size={16} /> {t.qrAsPng}
                  </a>
                  <p className="text-xs text-white/30 mt-4 break-all">https://treue.marketif.de/dashboard/{slug}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECURITY TAB */}
        {activeTab === 'security' && (
          <div className="space-y-6 max-w-2xl">
            <div className="p-6 rounded-3xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-3 mb-6">
                <Lock size={20} style={{ color: merchant?.primary_color || '#D4AF37' }} />
                <h2 className="text-lg font-bold text-white">{t.changeMasterPin}</h2>
              </div>
              <p className="text-sm text-white/50 mb-6">
                {t.changeMasterPinDesc}
              </p>
              <form onSubmit={handlePinChange} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">{t.currentPin}</label>
                  <div className="relative">
                    <input
                      type={showOldPin ? "text" : "password"}
                      inputMode="numeric"
                      value={oldPin}
                      onChange={(e) => setOldPin(e.target.value)}
                      required
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none transition-all text-sm pr-12"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowOldPin(!showOldPin)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                    >
                      {showOldPin ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-white/60 mb-2">{t.newPinRule}</label>
                  <div className="relative">
                    <input
                      type={showNewPin ? "text" : "password"}
                      inputMode="numeric"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      required
                      minLength={4} maxLength={4} pattern="\d{4}"
                      className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white outline-none transition-all text-sm pr-12"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowNewPin(!showNewPin)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/80 transition-colors"
                    >
                      {showNewPin ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                {pinChangeStatus.error && (
                  <p className="text-red-500 text-xs bg-red-500/10 p-3 rounded-xl border border-red-500/20">{pinChangeStatus.error}</p>
                )}
                {pinChangeStatus.success && (
                  <p className="text-green-500 text-xs bg-green-500/10 p-3 rounded-xl border border-green-500/20">{pinChangeStatus.success}</p>
                )}

                <button 
                  type="submit" 
                  disabled={pinChangeStatus.loading}
                  className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-black transition-all disabled:opacity-50 mt-4" 
                  style={{ background: merchant?.primary_color || '#D4AF37' }}
                >
                  {pinChangeStatus.loading ? <RefreshCw className="animate-spin mx-auto" size={16} /> : t.updatePin}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    )}
  </div>

      {/* Staff Modal */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setShowStaffModal(false)}>
          <div className="w-full max-w-sm p-8 rounded-[40px] space-y-6 animate-scale-up" style={{ background: '#111', border: '1px solid rgba(212,175,55,0.2)' }} onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-white">{t.addStaff}</h3>
            <form onSubmit={addStaff} className="space-y-4">
              <input value={newStaffName} onChange={e => setNewStaffName(e.target.value)} className="w-full bg-black/50 border border-white/10 rounded-2xl px-6 py-4 text-white outline-none focus:border-white/50 transition-all" placeholder={t.staffNamePlaceholder || "Name (z.B. Latif)"} />
              <input value={newStaffPin} onChange={e => setNewStaffPin(e.target.value)} maxLength={4} pattern="\d{4}" className="w-full bg-black/50 border border-white/10 rounded-2xl px-6 py-4 text-white font-mono tracking-[0.5em] text-center outline-none focus:border-white/50 transition-all" placeholder="PIN" />
              <button 
                type="submit" 
                disabled={isAddingStaff}
                className="w-full py-4 rounded-2xl font-bold text-black flex items-center justify-center gap-2 disabled:opacity-50" 
                style={{ backgroundColor: primaryColor }}
              >
                {isAddingStaff ? <RefreshCw size={20} className="animate-spin" /> : (t.addBtn || 'Hinzufügen')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90" onClick={() => !deleting && setConfirmDelete(null)}>
          <div className="w-full max-w-sm p-8 rounded-[40px] space-y-4" style={{ background: '#111', border: '1px solid rgba(255,255,255,0.08)' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <AlertTriangle size={24} className="text-red-500" />
              <h3 className="text-white font-bold text-lg">{t.deleteCustomerTitle}</h3>
            </div>
            <p className="text-white/60 text-sm">{t.card} {confirmDelete.wallet_object_id?.substring(0, 8)}{t.deleteIrrevocably}</p>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setConfirmDelete(null)} disabled={deleting} className="flex-1 py-4 rounded-2xl border border-white/10 text-white/60 hover:bg-white/5 transition-all">{t.cancel}</button>
              <button onClick={() => deleteCustomer(confirmDelete)} disabled={deleting} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold flex items-center justify-center gap-2">
                {deleting ? <RefreshCw size={16} className="animate-spin" /> : 'Löschen'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex" onClick={() => setSelectedCustomer(null)}>
          {/* Backdrop */}
          <div className="flex-1 bg-black/60 backdrop-blur-sm" />
          {/* Drawer */}
          <div
            className="w-full max-w-md h-full overflow-y-auto flex flex-col"
            style={{ background: '#0E0E0E', borderLeft: '1px solid rgba(255,255,255,0.08)' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-[#0E0E0E] z-10">
              <div className="flex-1 pr-3 min-w-0">
                <h3 className="text-white font-bold text-lg">{t.customerDetail}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-xs text-white/50 select-all break-all">
                    {selectedCustomer.wallet_object_id || selectedCustomer.id}
                  </span>
                  <button
                    onClick={() => {
                      const idToCopy = selectedCustomer.wallet_object_id || selectedCustomer.id;
                      if (idToCopy) {
                        navigator.clipboard.writeText(idToCopy);
                        setCopiedId(true);
                        setTimeout(() => setCopiedId(false), 2000);
                      }
                    }}
                    title="Kopieren"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-colors shrink-0"
                  >
                    {copiedId ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  </button>
                </div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="p-2 rounded-xl bg-white/5 text-white/40 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Manual Point Editor */}
            <div className="p-6 border-b border-white/5">
              <div className="flex items-center gap-2 mb-4">
                <Edit3 size={16} style={{ color: primaryColor }} />
                <h4 className="text-sm font-bold text-white">{t.correctStamps}</h4>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setEditPoints(p => Math.max(0, (p ?? 0) - 1))}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all"
                ><Minus size={18} /></button>
                <div className="flex-1 text-center">
                  <span className="text-4xl font-black text-white">{editPoints}</span>
                  <span className="text-white/20 text-xl"> / {merchant?.stamp_goal || 9}</span>
                </div>
                <button
                  onClick={() => setEditPoints(p => {
                    const goal = merchant?.stamp_goal || 9;
                    if ((p ?? 0) >= goal) return 0;
                    return (p ?? 0) + 1;
                  })}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-center hover:bg-white/10 transition-all"
                ><Plus size={18} /></button>
              </div>
              {editPoints !== selectedCustomer.points && (
                <button
                  onClick={savePoints}
                  disabled={savingPoints}
                  className="w-full mt-4 py-3 rounded-2xl font-bold text-black text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ backgroundColor: primaryColor }}
                >
                  {savingPoints ? <RefreshCw size={16} className="animate-spin" /> : t.save}
                </button>
              )}
            </div>

            {/* Stamp History */}
            <div className="p-6 flex-1">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={16} className="text-white/40" />
                <h4 className="text-sm font-bold text-white">{t.stampHistoryTitle}</h4>
              </div>
              {historyLoading ? (
                <div className="flex justify-center py-8"><RefreshCw size={24} className="animate-spin text-white/20" /></div>
              ) : stampHistory.length === 0 ? (
                <p className="text-center text-white/20 text-sm py-8 italic">{t.noActivityFound}</p>
              ) : (
                <div className="space-y-3">
                  {stampHistory.map((s: any) => (
                    <div key={s.id} className="flex items-center gap-4 p-4 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <div className={`w-2 h-2 rounded-full shrink-0 ${s.type === 'earn' ? 'bg-green-500' : s.type === 'correction' ? 'bg-blue-500' : 'bg-yellow-500'}`} />
                      <div className="flex-1">
                        <p className={`text-sm font-bold ${s.type === 'earn' ? 'text-green-400' : s.type === 'correction' ? 'text-blue-400' : 'text-yellow-400'}`}>
                          {s.type === 'earn' ? `+${s.amount} Stempel` : s.type === 'correction' ? `${s.amount > 0 ? '+' : ''}${s.amount} Stempel` : t.rewardRedeemedIcon}
                        </p>
                        <div className="flex items-center justify-between mt-0.5">
                          <p className="text-[10px] text-white/30">{new Date(s.created_at).toLocaleString(lang === 'fr' ? 'fr-FR' : 'de-DE')}</p>
                          {s.staff_loyality?.name && (
                            <p className="text-[10px] text-white/50 font-medium">👤 {s.staff_loyality.name}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-fade-in-up">
          <div className={`flex items-center gap-2 px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-md border ${
            toastMessage.type === 'error' 
              ? 'bg-red-500/20 border-red-500/50 text-red-100' 
              : 'bg-green-500/20 border-green-500/50 text-green-100'
          }`}>
            {toastMessage.type === 'error' ? (
              <AlertTriangle size={18} className="text-red-400" />
            ) : (
              <CheckCircle size={18} className="text-green-400" />
            )}
            <span className="text-sm font-medium">{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* Table Stand QR Modal */}
      {showTableStandModal && merchant && (
        <TableStandModal
          merchant={merchant}
          lang={lang === 'fr' ? 'fr' : 'de'}
          onClose={() => setShowTableStandModal(false)}
          lang={lang === 'fr' ? 'fr' : 'de'}
        />
      )}
    </main>
  );
}
