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
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { biopackService } from '../services/biopackService';
import { haptics } from '../services/haptics';
import { WellbeingProfile } from '../types';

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
  const [chunkMinutes, setChunkMinutes] = useState(profile.studyChunkMinutes);
  const [hapticsEnabled, setHapticsEnabled] = useState(() => haptics.isEnabled());
  const [savedToast, setSavedToast] = useState(false);

  const handleSaveChunk = (mins: number) => {
    setChunkMinutes(mins);
    const updated = { ...profile, studyChunkMinutes: mins };
    StorageService.saveProfile(updated);
    onProfileUpdated(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleToggleHaptics = (enable: boolean) => {
    haptics.setEnabled(enable);
    setHapticsEnabled(enable);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const [biopackStatus, setBiopackStatus] = useState<string | null>(null);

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
      setBiopackStatus('???? ?????????? ?????????????? ???????? .biopack ??????????.');
    } catch {
      setBiopackStatus('???????? ?????????? ???????? .biopack.');
    }
  };

  const handleImportBiopack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await biopackService.importPack(text);
      setBiopackStatus(`???? ?????????????? ${res.importedCards} ?????????? ??${res.importedMasteries} ?????????? ??????????.`);
    } catch (err) {
      setBiopackStatus(err instanceof Error ? err.message : '?????? .biopack ?????? ????????.');
    } finally {
      e.target.value = '';
    }
  };

  const handleReset = async () => {
    if (
      confirm(
        'Are you sure you want to reset your local IndexedDB storage, FSRS cards, and exam history?'
      )
    ) {
      await StorageService.resetAll();
      window.location.reload();
    }
  };

  return (
    <div aria-label="الإعدادات"
      data-testid="screen-settings"
      className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-300"
    >
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <button aria-label="رجوع"
          data-testid="nav-back"
          onClick={onBack}
          className="p-4 rounded-xl glass-card border border-accent-cyan-border hover:bg-accent-cyan text-slate-200 hover:text-white transition min-h-[44px]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-400" />
            Application Settings & Curriculum Guide
          </h1>
          <p className="text-xs text-slate-200">
            Customize your learning parameters, Pomodoro intervals, and study preferences.
          </p>
        </div>
      </div>

      {savedToast && (
        <div
          data-testid="settings-saved-toast"
          className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold animate-in fade-in"
        >
          <Check className="w-4 h-4" />
          <span>Settings saved successfully.</span>
        </div>
      )}

      {/* Study Chunk / Pomodoro */}
      <div className="p-5 rounded-2xl bg-[#0E1A35]/80 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Clock className="w-4 h-4 text-teal-400" />
          <span>Agent 7: Study Chunk (Pomodoro Duration)</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          Intervals of focused biological deep dive before taking a 5-minute memory consolidation
          break.
        </p>

        <div className="flex items-center gap-3 pt-2">
          {[25, 45, 60].map((mins) => (
            <button
              data-testid={`pomodoro-${mins}`}
              key={mins}
              onClick={() => handleSaveChunk(mins)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                chunkMinutes === mins
                  ? 'bg-teal-500 text-white border-teal-400 font-black'
                  : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
              }`}
            >
              {mins} Minutes
            </button>
          ))}
        </div>
      </div>

      {/* Tactile Haptic Feedback Card */}
      <div className="p-5 rounded-2xl bg-[#0E1A35]/80 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Vibrate className="w-4 h-4 text-teal-400" />
            <span>Tactile Haptic Feedback (Mobile Vibration API)</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700">
            {haptics.isSupported() ? 'Supported' : 'Not Supported in Browser'}
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          Provides subtle mechanical tick pulses (10ms) during screen transitions, modal dialog
          activations, and achievement awards on touch devices.
        </p>

        <div className="flex items-center gap-3 pt-2">
          <button
            data-testid="haptics-enabled"
            onClick={() => handleToggleHaptics(true)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
              hapticsEnabled
                ? 'bg-teal-500 text-white border-teal-400 font-black'
                : 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-800'
            }`}
          >
            Haptics Enabled
          </button>
          <button
            data-testid="haptics-disabled"
            onClick={() => handleToggleHaptics(false)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
              !hapticsEnabled
                ? 'bg-slate-700 text-white border-slate-600 font-bold'
                : 'bg-slate-900 text-slate-200 border-slate-800 hover:bg-slate-800'
            }`}
          >
            Muted (Off)
          </button>
        </div>
      </div>

      {/* Curriculum Standards Notice */}
      <div className="p-5 rounded-2xl bg-[#0E1A35]/80 border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span>Official Egyptian Ministry Standards</span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          BioThanaweya is designed specifically for students in Egyptian Thanaweya Amma (Languages
          Schools / التجريبية والمتميزة واللغات الخاصة), strictly following the Ministry of
          Education biology curriculum:
        </p>
        <ul className="text-xs text-slate-200 space-y-1 list-disc list-inside">
          <li>
            Unit 1: Structure and Function in Living Organisms (Support & Movement, Hormones,
            Reproduction, Immunity).
          </li>
          <li>
            Unit 2: Molecular Biology (DNA structure & replication, RNA, Genetic Code, and Genetic
            Engineering).
          </li>
          <li>
            Mark schemes enforce mandatory deductions for omitted ions (Ca²⁺), neurotransmitters
            (ACh), enzymes (cholinesterase, ligase), and structural landmarks.
          </li>
        </ul>
      </div>

      {/* Data Management & IndexedDB Vault */}
      <div className="p-5 rounded-2xl bg-[#0E1A35]/80 border border-teal-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Database className="w-4 h-4 text-teal-400" />
            <span>Persistent IndexedDB Vault & Portability</span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20">
            FOSS Engine
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          Your learning history, FSRS memory weights, topic masteries, and exam results are safely
          stored in your browser's private IndexedDB database. You can export complete JSON backups
          or restore previous snapshots at any time.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {onOpenStorageModal && (
            <button
              data-testid="backup-manage"
              onClick={onOpenStorageModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white text-xs font-bold transition shadow-lg shadow-teal-500/20 min-h-[44px]"
             >
              <Database className="w-4 h-4" />
              Manage Storage & Backups
            </button>
          )}
          <button
            data-testid="factory-reset"
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition min-h-[44px]"
           >
            <RotateCcw className="w-4 h-4" />
            Factory Reset
          </button>
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3" dir="rtl">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">?????? ???????????????? ?????????????????? ?????????????? (.biopack)</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
            Checksum Verified
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">
          ???????? ???????????? ???????????????? ???????????? ???????????? ???? ?????? .biopack ?????????? ???????????? ???? ???????????? ???????? ????????????.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="biopack-export"
            onClick={() => void handleExportBiopack()}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 text-xs font-bold transition min-h-[44px]"
          >
            ?????????? ?????????????? .biopack
          </button>
          <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition cursor-pointer flex items-center min-h-[44px]">
            ?????????????? .biopack
            <input
              type="file"
              data-testid="biopack-import"
              accept=".biopack,.json,application/json"
              onChange={(e) => void handleImportBiopack(e)}
              className="hidden"
            />
          </label>
        </div>
        {biopackStatus && (
          <p className="text-xs text-teal-300 font-semibold">{biopackStatus}</p>
        )}
      </div>
    </div>
  );
};
