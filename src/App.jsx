import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CalendarDays,
  CalendarRange,
  Clock,
  Coffee,
  Compass,
  Download,
  Heart,
  Hash,
  Image as ImageIcon,
  Layers,
  Settings,
  WifiOff,
} from 'lucide-react';
import ZodiacTab from './components/ZodiacTab';
import NumerologyTab from './components/NumerologyTab';
import ImageAnalysisTab from './components/ImageAnalysisTab';
import DailyTab from './components/DailyTab';
import MonthlyTab from './components/MonthlyTab';
import CompatibilityTab from './components/CompatibilityTab';
import TarotTab from './components/TarotTab';
import { ProfilesProvider } from './context/ProfilesContext';
import { GlossaryProvider, useGlossary } from './context/GlossaryContext';
import SettingsModal from './components/SettingsModal';
import HistoryModal from './components/HistoryModal';
import DonateModal from './components/DonateModal';
import NightSkyHero from './components/NightSkyHero';
import StarryCatMascot from './components/StarryCatMascot';
import {
  addHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  deleteProfile,
  importHistory,
  isAIConfigured,
  loadHistory,
  loadProfiles,
  loadSettings,
  saveProfile,
  saveSettings,
} from './utils/storage';
import { checkProxyHealth } from './services/gemini';

const TABS = [
  { id: 'zodiac', label: 'เช็กราศี', shortLabel: 'เช็กราศี', icon: Compass },
  { id: 'daily', label: 'ดวงวันนี้', shortLabel: 'วันนี้', icon: CalendarDays },
  { id: 'monthly', label: 'ดวงรายเดือน', shortLabel: 'รายเดือน', icon: CalendarRange },
  { id: 'tarot', label: 'ไพ่ทาโรต์', shortLabel: 'ไพ่ทาโรต์', icon: Layers, badge: 'ใหม่' },
  { id: 'compat', label: 'ดูคู่เข้ากัน', shortLabel: 'ดูคู่', icon: Heart },
  { id: 'numerology', label: 'เลขศาสตร์', shortLabel: 'เลขศาสตร์', icon: Hash },
  { id: 'image', label: 'AI ดูภาพ', shortLabel: 'ดูภาพ', icon: ImageIcon },
];

function getInitialTab() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (TABS.some((t) => t.id === tab)) return tab;
  } catch {
    // Ignore
  }
  return 'zodiac';
}

function AppShell() {
  const { openGlossary } = useGlossary();
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [settings, setSettings] = useState(() => loadSettings());
  const [proxyStatus, setProxyStatus] = useState({
    ok: false,
    serverKeyConfigured: false,
    rateLimit: null,
  });
  const [history, setHistory] = useState(() => loadHistory());
  const [profiles, setProfiles] = useState(() => loadProfiles());
  const [lastZodiacResult, setLastZodiacResult] = useState(null);

  useEffect(() => {
    let active = true;
    checkProxyHealth(settings.proxyUrl).then((status) => {
      if (active) setProxyStatus(status);
    });
    return () => {
      active = false;
    };
  }, [settings.proxyUrl]);

  const effectiveSettings = {
    ...settings,
    serverProxyReady: proxyStatus.serverKeyConfigured,
  };
  const aiReady = isAIConfigured(effectiveSettings);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const handleAppInstalled = () => setInstallPrompt(null);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const handleSaveSettings = (nextSettings) => {
    saveSettings(nextSettings);
    setSettings(nextSettings);
  };

  const handleAddHistory = (entry) => {
    const updated = addHistoryEntry(entry);
    setHistory(updated);
  };

  const handleDeleteHistory = (id) => {
    setHistory(deleteHistoryEntry(id));
  };

  const handleImportHistory = (text) => {
    const result = importHistory(text);
    setHistory(result.history);
    return result;
  };

  const handleClearHistory = () => {
    setHistory(clearHistory());
  };

  const handleSaveProfile = (profile) => {
    setProfiles(saveProfile(profile));
  };

  const handleDeleteProfile = (id) => {
    setProfiles(deleteProfile(id));
  };

  return (
    <div className="min-h-dvh text-[var(--ink)] flex flex-col pb-24 md:pb-12">
      {/* Night Sky Translucent Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#0B1030]/85 backdrop-blur-md border-b border-[var(--line-soft)]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-11 w-11 rounded-2xl bg-[var(--sky-2)] border border-[var(--line)] flex items-center justify-center shrink-0 overflow-hidden shadow-[0_6px_18px_rgba(3,6,30,0.4)]">
              <StarryCatMascot mood="idle" className="w-10 h-10" title="โลโก้แมวดาว" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-[var(--ink)] leading-tight truncate">
                Astro &amp; Numerology Advisor
              </h1>
              <p className="text-xs sm:text-sm text-[var(--muted)] truncate">
                โหราศาสตร์ไทย–สากล ไพ่ทาโรต์ และเลขศาสตร์เข้าใจง่าย
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isOffline && (
              <span
                title="กำลังใช้งานแบบออฟไลน์"
                className="inline-flex items-center gap-1.5 px-3 h-10 rounded-full bg-[var(--mint-soft)] border border-[#6EE7B7]/40 text-xs font-semibold text-[#6EE7B7]"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ออฟไลน์</span>
              </span>
            )}

            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPWA}
                className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-[var(--spark)] hover:bg-[var(--spark-hover)] text-[var(--spark-ink)] text-xs sm:text-sm font-semibold transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">ติดตั้งแอป</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsDonateOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full bg-[var(--spark-soft)] hover:bg-[var(--spark)] border border-[var(--spark-border)] hover:border-[var(--spark)] text-xs sm:text-sm text-[var(--spark)] hover:text-[var(--spark-ink)] font-semibold transition-all cursor-pointer"
              aria-label="เลี้ยงกาแฟผู้พัฒนา"
            >
              <Coffee className="h-4 w-4" />
              <span className="hidden sm:inline">เลี้ยงกาแฟ</span>
            </button>

            <button
              type="button"
              onClick={() => openGlossary()}
              className="relative inline-flex items-center gap-2 px-3.5 h-10 rounded-full bg-[var(--sky-1)]/70 hover:bg-[var(--sky-3)] border border-[var(--line)] text-xs sm:text-sm text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="เปิดหน้าคำศัพท์"
            >
              <BookOpen className="h-4 w-4 text-[var(--spark)]" />
              <span className="hidden sm:inline">คำศัพท์</span>
            </button>

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 h-10 rounded-full bg-[var(--sky-1)]/70 hover:bg-[var(--sky-3)] border border-[var(--line)] text-xs sm:text-sm text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="เปิดประวัติการดูดวง"
            >
              <Clock className="h-4 w-4 text-[var(--spark)]" />
              <span className="hidden sm:inline">ประวัติ</span>
              {history.length > 0 && (
                <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[var(--spark)] text-[var(--spark-ink)] text-[11px] font-bold flex items-center justify-center">
                  {history.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 h-10 rounded-full bg-[var(--sky-1)]/70 hover:bg-[var(--sky-3)] border border-[var(--line)] text-xs sm:text-sm text-[var(--ink)] transition-colors cursor-pointer"
              aria-label="ตั้งค่า Gemini API"
            >
              <Settings className="h-4 w-4 text-[var(--ink)]" />
              <span className="hidden sm:inline">ตั้งค่า AI</span>
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  aiReady ? 'bg-[var(--mint)]' : 'bg-[var(--spark)]'
                }`}
                title={
                  settings.apiKey
                    ? 'เชื่อมต่อด้วย API Key ส่วนตัวแล้ว'
                    : proxyStatus.serverKeyConfigured
                      ? 'เชื่อมต่อผ่าน Server Proxy พร้อมใช้งาน'
                      : 'ยังไม่ได้ตั้งค่า AI'
                }
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1100px] w-full mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6 sm:space-y-7">
        {/* Desktop Friendly Rounded Tab Bar */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:grid grid-cols-7 gap-2 p-2 rounded-[22px] border border-[var(--line)] bg-[var(--sky-1)]/90 shadow-[0_10px_30px_rgba(3,6,30,0.35)]"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative min-w-0 flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 rounded-2xl text-center transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[var(--sky-3)] text-[var(--ink)] border border-[var(--spark)] shadow-[0_6px_18px_rgba(3,6,30,0.35)]'
                    : 'bg-transparent text-[var(--muted)] border border-transparent hover:bg-[var(--sky-2)]/80 hover:text-[var(--ink)]'
                }`}
              >
                {tab.badge && (
                  <span className="absolute -top-1.5 right-1.5 px-1.5 py-0.5 rounded-full bg-[var(--spark)] text-[var(--spark-ink)] text-[10px] font-bold leading-none">
                    {tab.badge}
                  </span>
                )}
                <span
                  className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                    isActive
                      ? 'bg-[var(--spark)] text-[var(--spark-ink)]'
                      : 'bg-[var(--sky-2)] text-[var(--spark)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-xs lg:text-sm font-medium w-full truncate">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Night Sky Hero (แสดงเฉพาะแท็บแรกตามที่ตกลง เพื่อไม่บังพื้นที่ใช้งานของแท็บอื่น) */}
        {activeTab === 'zodiac' && (
          <NightSkyHero
            onStartZodiac={() => {
              document
                .getElementById('zodiac-main-form')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onOpenTarot={() => setActiveTab('tarot')}
          />
        )}

        {/* Keep all tabs mounted to preserve user input & results */}
        <section id="zodiac-main-form" className={activeTab === 'zodiac' ? 'block anim-rise' : 'hidden'}>
          <ZodiacTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
            onZodiacComputed={setLastZodiacResult}
            profiles={profiles}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
          />
        </section>

        <section className={activeTab === 'daily' ? 'block anim-rise' : 'hidden'}>
          <DailyTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
            lastZodiacResult={lastZodiacResult}
          />
        </section>

        <section className={activeTab === 'monthly' ? 'block anim-rise' : 'hidden'}>
          <MonthlyTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
            lastZodiacResult={lastZodiacResult}
          />
        </section>

        <section className={activeTab === 'tarot' ? 'block anim-rise' : 'hidden'}>
          <TarotTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
            lastZodiacResult={lastZodiacResult}
          />
        </section>

        <section className={activeTab === 'compat' ? 'block anim-rise' : 'hidden'}>
          <CompatibilityTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
          />
        </section>

        <section className={activeTab === 'numerology' ? 'block anim-rise' : 'hidden'}>
          <NumerologyTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
          />
        </section>

        <section className={activeTab === 'image' ? 'block anim-rise' : 'hidden'}>
          <ImageAnalysisTab
            settings={effectiveSettings}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSaveHistory={handleAddHistory}
            lastZodiacResult={lastZodiacResult}
            profiles={profiles}
          />
        </section>

        <footer className="pt-8 pb-4 border-t border-[var(--line-soft)] space-y-4 text-sm text-[var(--muted)]">
          <div className="rounded-[20px] bg-[var(--sky-2)] border border-[var(--line)] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_12px_32px_rgba(3,6,30,0.35)]">
            <div className="flex items-start sm:items-center gap-3.5">
              <span className="h-11 w-11 rounded-2xl bg-[var(--spark-soft)] border border-[var(--spark-border)] flex items-center justify-center text-[var(--spark)] shrink-0">
                <Coffee className="h-5 w-5" />
              </span>
              <div>
                <p className="text-base font-semibold text-[var(--ink)]">
                  ชอบแอปนี้ไหม? ร่วมสนับสนุนค่ากาแฟให้ผู้พัฒนาได้
                </p>
                <p className="text-sm text-[var(--muted)] mt-0.5">
                  พัฒนาให้ใช้งานฟรี ไม่มีโฆษณา สแกนพร้อมเพย์ได้ตามสะดวก (29 / 59 / 99 บาท หรือตามศรัทธา)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsDonateOpen(true)}
              className="lambo-btn-gold px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer shrink-0 w-full sm:w-auto justify-center"
            >
              <Coffee className="h-4 w-4" />
              <span>เลี้ยงกาแฟผู้พัฒนา</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[13px] text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">
              Astro &amp; Numerology Advisor
            </span>
            <span>เพื่อความบันเทิง การรับรู้ตนเอง และแนวทางเชิงจิตวิทยา</span>
          </div>
        </footer>
      </main>

      {/* Mobile Night Sky Bottom Navigation Bar */}
      <nav
        aria-label="เมนูหลักมือถือ"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--line)] bg-[#0B1030]/95 backdrop-blur-md safe-pb"
      >
        <div className="grid grid-cols-7 max-w-xl mx-auto px-1 pt-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[var(--ink)] bg-[var(--sky-2)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span
                  className={`h-7 w-7 rounded-lg flex items-center justify-center ${
                    isActive ? 'bg-[var(--spark)] text-[var(--spark-ink)]' : 'text-[var(--muted)]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-[11px] font-medium truncate max-w-full px-0.5">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        proxyStatus={proxyStatus}
        onSave={handleSaveSettings}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onDelete={handleDeleteHistory}
        onClearAll={handleClearHistory}
        onImport={handleImportHistory}
      />

      <DonateModal isOpen={isDonateOpen} onClose={() => setIsDonateOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ProfilesProvider>
      <GlossaryProvider>
        <AppShell />
      </GlossaryProvider>
    </ProfilesProvider>
  );
}
