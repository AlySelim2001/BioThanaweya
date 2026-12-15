import React, { useState } from 'react';
import {
  ArrowLeft,
  Settings,
  Clock,
  RotateCcw,
  BookOpen,
  Check,
  Database,
  Vibrate,
  Compass,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { biopackService } from '../services/biopackService';
import { haptics } from '../services/haptics';
import { WellbeingProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { speakTerm } from '../utils/speech';
import { BIOLOGY_TERMS, CROSS_CHAPTER_LINKS } from '../services/pedagogicalAgents';

interface SettingsScreenProps {
  onBack: () => void;
  profile: WellbeingProfile;
  onProfileUpdated: (p: WellbeingProfile) => void;
  onOpenStorageModal?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onBack,
  profile,
  onProfileUpdated,
  onOpenStorageModal,
}) => {
  const { language, setLanguage, isRtl } = useLanguage();
  const isAr = language === 'ar';
  const [chunkMinutes, setChunkMinutes] = useState(profile.studyChunkMinutes);
  const [hapticsEnabled, setHapticsEnabled] = useState(() => haptics.isEnabled());
  const [savedToast, setSavedToast] = useState(false);
  const [biopackStatus, setBiopackStatus] = useState<string | null>(null);
  const [termQuery, setTermQuery] = useState('');

  const showSaved = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleSaveChunk = (mins: number) => {
    setChunkMinutes(mins);
    const updated = { ...profile, studyChunkMinutes: mins };
    StorageService.saveProfile(updated);
    onProfileUpdated(updated);
    showSaved();
  };

  const handleToggleHaptics = (enable: boolean) => {
    haptics.setEnabled(enable);
    setHapticsEnabled(enable);
    showSaved();
  };

  const handleSelectLanguage = (lang: 'ar' | 'en') => {
    setLanguage(lang);
    showSaved();
  };

  const handleExportBiopack = async () => {
    try {
      const json = await biopackService.sharePack();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `biothanaweya-${new Date().toISOString().slice(0, 10)}.biopack`;
      a.click();
      URL.revokeObjectURL(url);
      setBiopackStatus(
        isAr
          ? 'تم تصدير ومشاركة حزمة .biopack بنجاح.'
          : 'Exported and shared .biopack bundle successfully.'
      );
    } catch {
      setBiopackStatus(
        isAr
          ? 'تعذر تصدير حزمة .biopack.'
          : 'Could not export .biopack bundle.'
      );
    }
  };

  const handleImportBiopack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await biopackService.importPack(text);
      setBiopackStatus(
        isAr
          ? `تم استيراد ${res.importedCards} بطاقة و${res.importedMasteries} سجل إتقان.`
          : `Imported ${res.importedCards} cards and ${res.importedMasteries} mastery records.`
      );
    } catch (err) {
      setBiopackStatus(
        err instanceof Error
          ? err.message
          : isAr
            ? 'ملف .biopack غير صالح.'
            : 'Invalid .biopack file.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    const msg = isAr
      ? 'هل أنت متأكد من إعادة ضبط قاعدة البيانات وبطاقات FSRS وسجل الامتحانات؟'
      : 'Are you sure you want to reset your local IndexedDB storage, FSRS cards, and exam history?';
    if (confirm(msg)) {
      await StorageService.resetAll();
      window.location.reload();
    }
  };

  const filteredTerms = BIOLOGY_TERMS.filter((item) => {
    const q = termQuery.trim().toLowerCase();
    if (!q) return true;
    return item.ar.toLowerCase().includes(q) || item.en.toLowerCase().includes(q);
  }).slice(0, 4);

  return (
    <div
      aria-label={isAr ? 'الإعدادات' : 'Settings'}
      data-testid="screen-settings"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 space-y-6 animate-in fade-in duration-300"
    >
      <div className="flex items-center gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <button
          aria-label={isAr ? 'رجوع' : 'Back'}
          data-testid="nav-back"
          onClick={onBack}
          className="p-3.5 rounded-xl glass-card border border-accent-cyan-border hover:bg-accent-cyan text-[var(--fg-muted)] hover:text-white transition min-h-[44px]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-[var(--fg-primary)] flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            {isAr
              ? 'إعدادات التطبيق والمسار التعليمي'
              : 'Application Settings & Curriculum Track'}
          </h1>
          <p className="text-xs text-[var(--fg-muted)]">
            {isAr
              ? 'خصّص لغة المنهج وجلسات المذاكرة والنسخ الاحتياطي.'
              : 'Customize your school track language, Pomodoro intervals, and study preferences.'}
          </p>
        </div>
      </div>

      {savedToast && (
        <div
          data-testid="settings-saved-toast"
          className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold animate-in fade-in"
        >
          <Check className="w-4 h-4" />
          <span>{isAr ? 'تم حفظ الإعدادات بنجاح.' : 'Settings saved successfully.'}</span>
        </div>
      )}

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-cyan-500/30 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
          <Compass className="w-4 h-4 text-cyan-400" />
          <span>
            {isAr
              ? 'لغة المنهج ونوع التعليم'
              : 'Curriculum Language & School Track'}
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
          {isAr
            ? 'اختر المسار المناسب لمدرستك: العربية للتعليم الحكومي والخاص، أو الإنجليزية لمدارس اللغات والتجريبي.'
            : 'Switch between Arabic (Public & Private schools) and English (Languages & Experimental schools).'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            data-testid="lang-ar"
            onClick={() => handleSelectLanguage('ar')}
            className={`px-4 py-3 rounded-xl text-xs font-bold border transition text-start min-h-[44px] ${
              isAr
                ? 'bg-teal-500 text-white border-teal-400 font-black'
                : 'bg-slate-900 text-[var(--fg-muted)] border-slate-700 hover:bg-slate-800'
            }`}
          >
            العربية • التعليم الحكومي والخاص
          </button>
          <button
            type="button"
            data-testid="lang-en"
            onClick={() => handleSelectLanguage('en')}
            className={`px-4 py-3 rounded-xl text-xs font-bold border transition text-start min-h-[44px] ${
              !isAr
                ? 'bg-teal-500 text-white border-teal-400 font-black'
                : 'bg-slate-900 text-[var(--fg-muted)] border-slate-700 hover:bg-slate-800'
            }`}
          >
            English • Languages & Experimental
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
          <Clock className="w-4 h-4 text-teal-400" />
          <span>
            {isAr
              ? 'الوكيل 7: مدة جلسة المذاكرة (Pomodoro)'
              : 'Agent 7: Study Chunk (Pomodoro Duration)'}
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
          {isAr
            ? 'فترات تركيز عميق في الأحياء قبل استراحة 5 دقائق لتثبيت الذاكرة.'
            : 'Intervals of focused biological deep dive before taking a 5-minute memory consolidation break.'}
        </p>

        <div className="flex items-center gap-3 pt-2">
          {[25, 45, 60].map((mins) => (
            <button
              data-testid={`pomodoro-${mins}`}
              key={mins}
              onClick={() => handleSaveChunk(mins)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition min-h-[44px] ${
                chunkMinutes === mins
                  ? 'bg-teal-500 text-white border-teal-400 font-black'
                  : 'bg-slate-900 text-[var(--fg-muted)] border-slate-700 hover:bg-slate-800'
              }`}
            >
              {mins} {isAr ? 'دقيقة' : 'Minutes'}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
            <Vibrate className="w-4 h-4 text-teal-400" />
            <span>
              {isAr
                ? 'الاستجابة اللمسية (Haptics)'
                : 'Tactile Haptic Feedback (Mobile Vibration API)'}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-[var(--fg-muted)] border border-slate-700">
            {haptics.isSupported()
              ? isAr
                ? 'مدعوم'
                : 'Supported'
              : isAr
                ? 'غير مدعوم'
                : 'Not Supported'}
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
          {isAr
            ? 'نبضات اهتزاز خفيفة عند الإجابات الصحيحة والتنقل على الهاتف.'
            : 'Subtle mechanical tick pulses during screen transitions and correct answers.'}
        </p>

        <div className="flex items-center gap-3 pt-2">
          <button
            data-testid="haptics-enabled"
            onClick={() => handleToggleHaptics(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition min-h-[44px] ${
              hapticsEnabled
                ? 'bg-teal-500 text-white border-teal-400 font-black'
                : 'bg-slate-900 text-[var(--fg-muted)] border-slate-700 hover:bg-slate-800'
            }`}
          >
            {isAr ? 'تفعيل الاهتزاز' : 'Haptics Enabled'}
          </button>
          <button
            data-testid="haptics-disabled"
            onClick={() => handleToggleHaptics(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition min-h-[44px] ${
              !hapticsEnabled
                ? 'bg-slate-700 text-white border-slate-600 font-bold'
                : 'bg-slate-900 text-[var(--fg-muted)] border-[var(--border-subtle)] hover:bg-slate-800'
            }`}
          >
            {isAr ? 'إيقاف' : 'Muted (Off)'}
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>
              {isAr
                ? 'الوكيل 8 و9: قاموس المصطلحات وربط الفصول'
                : 'Agents 8 & 9: AR/EN Terminology & Synthesis'}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            Offline Ready
          </span>
        </div>
        <input
          type="search"
          value={termQuery}
          onChange={(e) => setTermQuery(e.target.value)}
          placeholder={
            isAr
              ? 'ابحث بالعربي أو English (مثل Sarcomere أو الجسم الأصفر)...'
              : 'Search AR or EN biology term (e.g. Sarcomere, PCR)...'
          }
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-400"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {filteredTerms.map((term) => (
            <div key={term.id} className="p-3 rounded-xl bg-[var(--glass-medium)] border border-[var(--border-subtle)] space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-teal-300">
                <span>{isAr ? term.ar : term.en}</span>
                <span className="text-[10px] text-[var(--fg-muted)] flex items-center gap-1.5">
                  <span>{isAr ? term.en : term.ar}</span>
                  <button
                    type="button"
                    onClick={() => speakTerm(term.en, 'en-US')}
                    className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 hover:bg-cyan-500/30 transition"
                    aria-label="Pronounce English term"
                  >
                    🔊
                  </button>
                </span>
              </div>
              <p className="text-[11px] text-[var(--fg-muted)] leading-relaxed">
                {isAr ? term.examNoteAr : term.examNoteEn}
              </p>
            </div>
          ))}
        </div>
        <div className="pt-1 space-y-1.5">
          {CROSS_CHAPTER_LINKS.slice(0, 2).map((link) => (
            <div key={link.id} className="p-2.5 rounded-xl bg-slate-900/50 border border-[var(--border-subtle)] text-[11px] text-[var(--fg-muted)]">
              <span className="font-bold text-cyan-300">{isAr ? link.titleAr : link.titleEn}: </span>
              {isAr ? link.synthesisAr : link.synthesisEn}
            </div>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-teal-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
            <Database className="w-4 h-4 text-teal-400" />
            <span>
              {isAr
                ? 'خزينة البيانات والنسخ الاحتياطي'
                : 'Persistent IndexedDB Vault & Portability'}
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20">
            FOSS Engine
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
          {isAr
            ? 'يتم حفظ تقدمك وبطاقات FSRS ونتائج الامتحانات محلياً على جهازك بخصوصية كاملة.'
            : 'Your learning history, FSRS memory weights, and exam results are safely stored locally on your device.'}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {onOpenStorageModal && (
            <button
              data-testid="backup-manage"
              onClick={onOpenStorageModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white text-xs font-bold transition shadow-lg shadow-teal-500/20 min-h-[44px]"
            >
              <Database className="w-4 h-4" />
              {isAr ? 'إدارة التخزين والنسخ' : 'Manage Storage & Backups'}
            </button>
          )}
          <button
            data-testid="factory-reset"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            {isAr ? 'إعادة ضبط المصنع' : 'Factory Reset'}
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-[var(--glass-medium)] border border-[var(--border-subtle)] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[var(--fg-primary)]">
            {isAr
              ? 'حزم المراجعة الأوفلاين (.biopack)'
              : 'Offline Study Packs (.biopack)'}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            Checksum Verified
          </span>
        </div>
        <p className="text-xs text-[var(--fg-muted)] leading-relaxed">
          {isAr
            ? 'تصدير واستيراد بطاقات المراجعة وسجلات الإتقان بصيغة .biopack موثّقة للعمل دون اتصال.'
            : 'Export and import FSRS cards and mastery progress in checksum-verified .biopack format.'}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="biopack-export"
            onClick={() => void handleExportBiopack()}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 text-xs font-bold transition min-h-[44px]"
          >
            {isAr ? 'تصدير حزمة .biopack' : 'Export .biopack'}
          </button>
          <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-[var(--fg-muted)] border border-slate-700 text-xs font-bold transition cursor-pointer flex items-center min-h-[44px]">
            {isAr ? 'استيراد .biopack' : 'Import .biopack'}
            <input
              type="file"
              data-testid="biopack-import"
              accept=".biopack,.json,application/json"
              onChange={(e) => void handleImportBiopack(e)}
              className="hidden"
            />
          </label>
        </div>
        {biopackStatus && <p className="text-xs text-teal-300 font-semibold">{biopackStatus}</p>}
      </div>
    </div>
  );
};
