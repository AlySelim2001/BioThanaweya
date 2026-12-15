import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { useState, useEffect, useRef, useMemo } from 'react';
import { Zap, Sparkles, Layers, Settings } from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion, type Variants } from 'framer-motion';
import { Global3DBackground } from './components/ui/Global3DBackground';
import { SevenAgentsModal } from './components/SevenAgentsModal'
;
import { StorageVaultModal } from './components/StorageVaultModal';
import { MinistryTextbookModal } from './components/MinistryTextbookModal';
import { DashboardScreen } from './screens/DashboardScreen';
import { TopicDetailScreen } from './screens/TopicDetailScreen';
import { PracticeScreen } from './screens/PracticeScreen';
import { FormulaLabScreen } from './screens/FormulaLabScreen';
import { BiologyCalculatorsScreen } from './screens/BiologyCalculatorsScreen';
import { SpatialHudScreen } from './screens/SpatialHudScreen';
import { ExamTrapsScreen } from './screens/ExamTrapsScreen';
import { RevisionPathScreen } from './screens/RevisionPathScreen';
import { SimulationLabScreen } from './screens/SimulationLabScreen';
import { FsrsReviewScreen } from './screens/FsrsReviewScreen';
import { SimulatedExamScreen } from './screens/SimulatedExamScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StorageService } from './services/storage';
import { haptics } from './services/haptics';
import { TopicMastery, WellbeingProfile } from './types';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { useNativeAppLifecycle } from './hooks/useNativeAppLifecycle';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

// Hierarchical depth map for direction-aware sliding
const SCREEN_DEPTH: Record<string, number> = {
  dashboard: 0,
  simulations: 1,
  formula_lab: 1,
  biology_calculators: 1,
  spatial_hud: 1,
  exam_traps: 1,
  revision_path: 1,
  fsrs: 1,
  simulated_exam: 1,
  settings: 1,
  topic_detail: 1,
  practice: 2,
};

function MainApp() {
  const [currentScreen, setCurrentScreen] = useState<string>('dashboard');
  const [activeTopicId, setActiveTopicId] = useState<string>('sarcomere_contraction');
  const [navDirection, setNavDirection] = useState<number>(1);
  const [profile, setProfile] = useState<WellbeingProfile>(() => StorageService.getProfile());
  const [topicMasteries, setTopicMasteries] = useState<TopicMastery[]>(() =>
    StorageService.getTopicMasteries()
  );
  const [isAgentsModalOpen, setIsAgentsModalOpen] = useState(false);
  const [isStorageModalOpen, setIsStorageModalOpen] = useState(false);
  const [isTextbookModalOpen, setIsTextbookModalOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const stored = window.localStorage.getItem('biothanaweya-theme');
      return stored === 'dark' || stored === 'light' ? stored : 'dark';
    } catch {
      return 'dark';
    }
  });
  const screenRef = useRef(currentScreen);
  screenRef.current = currentScreen;

  useNativeAppLifecycle(() => {
    // Close any open modal/drawer before navigating or exiting.
    if (isAgentsModalOpen) { setIsAgentsModalOpen(false); return; }
    if (isStorageModalOpen) { setIsStorageModalOpen(false); return; }
    if (isTextbookModalOpen) { setIsTextbookModalOpen(false); return; }
    if (screenRef.current !== 'dashboard') {
      handleNavigate('dashboard');
    } else if (Capacitor.isNativePlatform()) {
      void CapApp.exitApp();
    }
  });

  useEffect(() => {
    const setThemeClass = () => {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    setThemeClass();
    try {
      window.localStorage.setItem('biothanaweya-theme', theme);
    } catch {
      // Ignore storage write failures.
    }
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'theme') {
        setTheme(e.newValue as 'light' | 'dark');
        setThemeClass();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [theme]);

  // Mark Android WebView shells so CSS can drop fragile backdrop-filter blur
  // (a known source of blocky compositor artifacts on Android WebView).
  useEffect(() => {
    const ua = navigator.userAgent || '';
    const bridge = (window as unknown as { BioThanaweyaNative?: { isNativeAndroid?: () => boolean } }).BioThanaweyaNative;
    const isAndroidWebView =
      (bridge && typeof bridge.isNativeAndroid === 'function' && bridge.isNativeAndroid() === true) ||
      (/Android/i.test(ua) && /wv\b/i.test(ua));
    if (isAndroidWebView) {
      document.documentElement.classList.add('android-webview');
    }
    const handleWebGLContextLost = (e: Event) => {
      e.preventDefault();
    };
    document.addEventListener('webglcontextlost', handleWebGLContextLost, true);
    return () => document.removeEventListener('webglcontextlost', handleWebGLContextLost, true);
  }, []);

  const shouldReduceMotion = useReducedMotion();
  const { language, toggleLanguage, isRtl } = useLanguage();

  useEffect(() => {
    let cancelled = false;
    StorageService.init()
      .then(() => {
        if (cancelled) return;
        setProfile(StorageService.getProfile());
        setTopicMasteries(StorageService.getTopicMasteries());
      })
      .catch(() => {
        // Storage init failed; keep in-memory defaults.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Re-hydrate in-memory state after a native pause/resume cycle.
  useEffect(() => {
    const handler = () => {
      StorageService.init()
        .then(() => {
          setProfile(StorageService.getProfile());
          setTopicMasteries(StorageService.getTopicMasteries());
        })
        .catch(() => {
          // Ignore resume rehydration failures.
        });
    };
    window.addEventListener('biothanaweya:resume', handler);
    return () => window.removeEventListener('biothanaweya:resume', handler);
  }, []);

  const handleNavigate = (screen: string, topicId?: string) => {
    haptics.tick();
    const prevDepth = SCREEN_DEPTH[currentScreen] ?? 0;
    const nextDepth = SCREEN_DEPTH[screen] ?? 0;
    setNavDirection(nextDepth >= prevDepth ? 1 : -1);

    if (topicId) setActiveTopicId(topicId);
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleXpEarned = (amount: number) => {
    haptics.celebrate();
    const updated = StorageService.addXp(amount);
    setProfile(updated);
  };

  const handleCloseAgentsModal = () => {
    haptics.pop();
    setIsAgentsModalOpen(false);
  };

  const handleOpenStorageModal = () => {
    haptics.pop();
    setIsStorageModalOpen(true);
  };

  const handleCloseStorageModal = () => {
    haptics.pop();
    setIsStorageModalOpen(false);
  };

  const handleOpenTextbookModal = () => {
    haptics.pop();
    setIsTextbookModalOpen(true);
  };

  const handleCloseTextbookModal = () => {
    haptics.pop();
    setIsTextbookModalOpen(false);
  };

  const handleDataRestored = () => {
    haptics.pop();
    setProfile(StorageService.getProfile());
    setTopicMasteries(StorageService.getTopicMasteries());
  };

  // Subtle horizontal slide with spring damping & accessibility fallback
  const screenVariants: Variants = useMemo(
    () => ({
      initial: (direction: number) => ({
        opacity: 0,
        x: shouldReduceMotion ? 0 : direction > 0 ? (isRtl ? -32 : 32) : isRtl ? 32 : -32,
      }),
      animate: {
        opacity: 1,
        x: 0,
        transition: {
          x: { type: 'spring' as const, stiffness: 280, damping: 28 },
          opacity: { duration: 0.22, ease: 'easeOut' as const },
        },
      },
      exit: (direction: number) => ({
        opacity: 0,
        x: shouldReduceMotion ? 0 : direction > 0 ? (isRtl ? 24 : -24) : isRtl ? -24 : 24,
        transition: {
          x: { type: 'spring' as const, stiffness: 280, damping: 28 },
          opacity: { duration: 0.16, ease: 'easeIn' as const },
        },
      }),
    }),
    [shouldReduceMotion, isRtl]
  );

  return (
    <div
      className="min-h-screen bg-[var(--bg-primary)] text-[var(--fg-primary)] flex flex-col font-sans transition-all duration-200"
      style={{ isolation: 'isolate' }}
    >
      <Global3DBackground />
      <header
        className="sticky top-0 z-30 backdrop-blur-md bg-[var(--glass-strong)] border-b border-[var(--border-subtle)] px-4 py-2.5 flex items-center justify-between gap-2"
        style={{ paddingTop: 'max(0.625rem, env(safe-area-inset-top, 0px))' }}
      >
        <button
          type="button"
          data-testid="nav-dashboard"
          onClick={() => handleNavigate('dashboard')}
          className="text-sm font-black tracking-tight text-teal-300 hover:text-white transition min-h-[40px] px-2"
        >
          BioThanaweya
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="nav-theme-toggle"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            className="p-2 rounded-xl text-xs font-bold border bg-[var(--glass-medium)] border-[var(--border-subtle)] text-[var(--accent-cyan)] hover:border-[var(--accent-cyan)] transition min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Toggle crystal theme"
          >
            {theme === 'dark' ? <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg> : <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>}
          </button>
          <button
            type="button"
            data-testid="nav-lang-toggle"
            onClick={toggleLanguage}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border bg-slate-900/80 border-slate-700 text-cyan-300 hover:border-cyan-400 transition min-h-[40px]"
            aria-label="Toggle language"
          >
            {language === 'ar' ? 'EN' : 'عربي'}
          </button>
          <button
            type="button"
            data-testid="nav-simulations"
            onClick={() => handleNavigate('simulations')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition min-h-[40px] ${
              currentScreen === 'simulations'
                ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                : 'bg-[var(--glass-medium)] border-[var(--border-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {language === 'ar' ? 'مختبرات 4D التفاعلية' : '4D Labs'}
          </button>
          <button
            type="button"
            data-testid="nav-settings"
            onClick={() => handleNavigate('settings')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition min-h-[40px] ${
              currentScreen === 'settings'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-[var(--glass-medium)] border-[var(--border-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-cyan)]'
            }`}
          >
            {language === 'ar' ? 'الإعدادات' : 'Settings'}
          </button>
        </div>
      </header>
      <main className="flex-1 relative overflow-x-hidden min-h-[calc(100vh-8rem)] pb-24">
        <AnimatePresence mode="wait" custom={navDirection}>
          <motion.div
            key={currentScreen}
            custom={navDirection}
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full bg-[var(--bg-primary)]/92 border border-[var(--border-subtle)] shadow-xl"
          >
            {currentScreen === 'dashboard' && (
              <DashboardScreen
                onNavigateToTopic={(tId) => handleNavigate('topic_detail', tId)}
                onNavigateToPractice={(tId) => handleNavigate('practice', tId)}
                onNavigateToFsrs={(tId) => handleNavigate('fsrs', tId)}
                onNavigateToFormulaLab={() => handleNavigate('formula_lab')}
                onNavigateToBiologyCalculators={() => handleNavigate('biology_calculators')}
                onNavigateToSpatialHud={() => handleNavigate('spatial_hud')}
                onNavigateToExamTraps={() => handleNavigate('exam_traps')}
                onNavigateToRevisionPath={() => handleNavigate('revision_path')}
                onNavigateToSimulatedExam={() => handleNavigate('simulated_exam')}
                onOpenTextbookModal={handleOpenTextbookModal}
                topicMasteries={topicMasteries}
                profile={profile}
              />
            )}

            {currentScreen === 'simulations' && <SimulationLabScreen />}

            {currentScreen === 'formula_lab' && (
              <FormulaLabScreen onBack={() => handleNavigate('dashboard')} />
            )}

            {currentScreen === 'biology_calculators' && (
              <BiologyCalculatorsScreen onBack={() => handleNavigate('dashboard')} />
            )}

            {currentScreen === 'spatial_hud' && (
              <SpatialHudScreen onBack={() => handleNavigate('dashboard')} />
            )}

            {currentScreen === 'exam_traps' && (
              <ExamTrapsScreen onBack={() => handleNavigate('dashboard')} />
            )}

            {currentScreen === 'revision_path' && (
              <RevisionPathScreen onBack={() => handleNavigate('dashboard')} />
            )}

            {currentScreen === 'fsrs' && (
              <FsrsReviewScreen
                topicId={activeTopicId}
                onBack={() => handleNavigate('dashboard')}
                onXpEarned={handleXpEarned}
              />
            )}

            {currentScreen === 'simulated_exam' && (
          <SimulatedExamScreen
                onBack={() => handleNavigate('dashboard')}
                onXpEarned={handleXpEarned}
              />
            )}

            {currentScreen === 'topic_detail' && (
              <TopicDetailScreen
                topicId={activeTopicId}
                onBack={() => handleNavigate('dashboard')}
                onNavigateToPractice={(tId: string) => handleNavigate('practice', tId)}
              />
            )}

            {currentScreen === 'practice' && (
              <PracticeScreen
                topicId={activeTopicId}
                onBack={() => handleNavigate('dashboard')}
                onXpEarned={handleXpEarned}
              />
            )}

            {currentScreen === 'settings' && (
              <SettingsScreen
                profile={profile}
                onBack={() => handleNavigate('dashboard')}
                onProfileUpdated={(updatedProfile: WellbeingProfile) => setProfile(updatedProfile)}
                onOpenStorageModal={handleOpenStorageModal}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 7 AI Agents Dialog */}
      <SevenAgentsModal isOpen={isAgentsModalOpen} onClose={handleCloseAgentsModal} />

      {/* Persistent Storage Vault Dialog */}
      <StorageVaultModal
        isOpen={isStorageModalOpen}
        onClose={handleCloseStorageModal}
        onDataRestored={handleDataRestored}
      />

      {/* Official Ministry Textbook Download Dialog */}
      <MinistryTextbookModal isOpen={isTextbookModalOpen} onClose={handleCloseTextbookModal} />

      {/* Mobile Crystal Bottom Navigation Bar */}
      <nav
        data-testid="bottom-nav"
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 bg-[var(--glass-strong)] border-t border-[var(--border-subtle)] backdrop-blur-md px-2 pt-1.5 shadow-[var(--shadow-soft)]"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="max-w-xl mx-auto grid grid-cols-5 items-center gap-1">
          <button
            type="button"
            onClick={() => handleNavigate('dashboard')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition min-h-[48px] ${
              currentScreen === 'dashboard'
                ? 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
            }`}
          >
            <svg className="w-4 h-4 mb-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
            <span>{language === 'ar' ? '\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629' : 'Home'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('practice', activeTopicId)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition min-h-[48px] ${
              currentScreen === 'practice'
                ? 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
            }`}
          >
            <Zap className="w-4 h-4 mb-0.5" />
            <span>{language === 'ar' ? '\u0627\u0644\u062a\u062f\u0631\u064a\u0628' : 'Practice'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('simulations')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-black transition min-h-[48px] shadow-md ${
              currentScreen === 'simulations'
                ? 'bg-[var(--accent-cyan)] text-[var(--accent-fg)]'
                : 'bg-[var(--accent-emerald)] text-[var(--accent-fg)] hover:opacity-95'
            }`}
          >
            <Sparkles className="w-4 h-4 mb-0.5" />
            <span>{language === 'ar' ? '4D \u0645\u062e\u062a\u0628\u0631' : '4D Labs'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('fsrs', activeTopicId)}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition min-h-[48px] ${
              currentScreen === 'fsrs'
                ? 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
            }`}
          >
            <Layers className="w-4 h-4 mb-0.5" />
            <span>{language === 'ar' ? '\u0627\u0644\u0645\u0631\u0627\u062c\u0639\u0629' : 'FSRS'}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('settings')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition min-h-[48px] ${
              currentScreen === 'settings'
                ? 'text-[var(--accent-cyan)] bg-[var(--accent-cyan-dim)]'
                : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
            }`}
          >
            <Settings className="w-4 h-4 mb-0.5" />
            <span>{language === 'ar' ? '\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a' : 'Settings'}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <MainApp />
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
