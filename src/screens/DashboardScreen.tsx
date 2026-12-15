import React, { useState, useMemo } from 'react';
import {
  Activity,
  BookOpen,
  Calculator,
  Download,
  Dna,
  Droplet,
  Flame,
  FlaskConical,
  Layers,
  Lightbulb,
  Play,
  Repeat,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SUB_TOPICS, CHAPTERS } from '../services/curriculumRepository';
import { GamificationBanner } from '../components/GamificationBanner';
import { TopicMastery, UnitCategory, WellbeingProfile } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface DashboardScreenProps {
  onNavigateToTopic: (topicId: string) => void;
  onNavigateToPractice: (topicId: string) => void;
  onNavigateToFsrs: (topicId?: string) => void;
  onNavigateToFormulaLab: () => void;
  onNavigateToBiologyCalculators: () => void;
  onNavigateToSpatialHud?: () => void;
  onNavigateToExamTraps: () => void;
  onNavigateToRevisionPath: () => void;
  onNavigateToSimulatedExam: () => void;
  onOpenTextbookModal: () => void;
  topicMasteries: TopicMastery[];
  profile: WellbeingProfile;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigateToTopic,
  onNavigateToPractice,
  onNavigateToFsrs,
  onNavigateToFormulaLab,
  onNavigateToBiologyCalculators,
  onNavigateToSpatialHud,
  onNavigateToExamTraps,
  onNavigateToRevisionPath,
  onNavigateToSimulatedExam,
  onOpenTextbookModal,
  topicMasteries,
  profile,
}) => {
  const [selectedUnit, setSelectedUnit] = useState<UnitCategory | 'ALL'>('ALL');
  const { language, isRtl, t } = useLanguage();

  const masteryPercent = useMemo(() => {
    if (!topicMasteries.length) return 0;
    const avg = topicMasteries.reduce((acc, m) => acc + Math.min(100, Math.round((m.stability / 30) * 100)), 0) / topicMasteries.length;
    return Math.max(8, Math.min(100, Math.round(avg)));
  }, [topicMasteries]);

  const filteredTopics = useMemo(
    () =>
      SUB_TOPICS.filter((tItem) => {
        if (selectedUnit === 'ALL') return true;
        return tItem.unit === selectedUnit;
      }),
    [selectedUnit]
  );

  const getChapterIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity':
        return <Activity className="w-5 h-5 text-accent-cyan" />;
      case 'Droplet':
        return <Droplet className="w-5 h-5 text-accent-cyan" />;
      case 'Repeat':
        return <Repeat className="w-5 h-5 text-accent-emerald" />;
      case 'Shield':
        return <Shield className="w-5 h-5 text-slate-200" />;
      case 'Dna':
        return <Dna className="w-5 h-5 text-slate-200" />;
      case 'FlaskConical':
        return <FlaskConical className="w-5 h-5 text-accent-emerald" />;
      default:
        return <Sparkles className="w-5 h-5 text-accent-cyan" />;
    }
  };

  return (
    <div aria-label="لوحة التحكم"
      data-testid="screen-dashboard"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6 animate-in fade-in duration-300"
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ paddingBottom: 'max(6rem, env(safe-area-inset-bottom, 0px))' }}
    >
      {/* 1. Hero Bento Card with Goal-Gradient Mastery Ring */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-[var(--glass-medium)] border border-[var(--accent-cyan-border)] shadow-[var(--shadow-soft)] overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card border border-[var(--accent-cyan-border)] text-[var(--accent-cyan)] text-xs font-bold tracking-wide">
              <Sparkles
                className="w-3.5 h-3.5 text-[var(--accent-cyan)] animate-spin"
                style={{ animationDuration: '6s' }}
              />
              <span>{t('heroBadge')}</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-[var(--fg-primary)] tracking-tight">
              {t('heroTitle')}
            </h1>

            <p className="text-sm md:text-base text-[var(--fg-muted)] leading-relaxed font-normal">
              {t('heroSubtitle')}
            </p>

            {/* Primary & Secondary Hero CTAs (Von Restorff + Fitt's Law) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                data-testid="nav-practice"
                onClick={() => onNavigateToPractice('sarcomere_contraction')}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[var(--accent-cyan)] text-[var(--accent-fg)] font-black text-sm shadow-lg transition active:scale-95 min-h-[48px]"
              >
                <Zap className="w-4 h-4" />
                <span>{t('practiceItemsBtn')}</span>
              </button>

              <button
                data-testid="nav-fsrs"
                onClick={() => onNavigateToFsrs('sarcomere_contraction')}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl glass-card border border-[var(--accent-cyan-border)] text-[var(--accent-cyan)] font-bold text-sm shadow-sm transition active:scale-95 min-h-[48px]"
              >
                <Layers className="w-4 h-4 text-[var(--accent-cyan)]" />
                <span>{t('fsrsCardsBtn')}</span>
              </button>
            </div>
          </div>

          {/* Goal-Gradient Progress Ring */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[var(--bg-tertiary)]/70 border border-[var(--border-subtle)] shrink-0">
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="7"
                  className="text-[var(--border-subtle)]"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  stroke="var(--accent-cyan)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={201}
                  strokeDashoffset={201 - (201 * masteryPercent) / 100}
                />
              </svg>
              <span className="absolute text-base font-black text-[var(--fg-primary)]">
                {masteryPercent}%
              </span>
            </div>
            <div className="space-y-1">
              <div className="text-xs font-black text-[var(--fg-primary)]">
                {language === 'ar' ? 'مؤشر الإتقان' : 'Mastery Goal'}
              </div>
              <div className="text-[11px] text-[var(--fg-muted)]">
                {language === 'ar' ? `${topicMasteries.length} درس متتبع` : `${topicMasteries.length} tracked topics`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Organized 3-Section UX Grid (Hick's Law + Law of Common Region) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 01 Exams & Traps */}
        <div className="rounded-3xl p-5 bg-[var(--glass-medium)] border border-[var(--border-subtle)] shadow-[var(--shadow-soft)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[var(--accent-cyan-dim)] text-[var(--accent-cyan)] text-xs font-black">
              01
            </span>
            <h2 className="text-sm font-black text-[var(--fg-primary)]">
              {language === 'ar' ? 'الامتحانات والتركات' : 'Exams & Traps'}
            </h2>
          </div>
          <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{t('examHeroDesc')}</p>
          <div className="flex flex-col gap-2 pt-1">
            <button
              data-testid="nav-exam"
              onClick={onNavigateToSimulatedExam}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-[var(--accent-emerald)] to-[var(--accent-cyan)] text-[var(--accent-fg)] font-black text-xs shadow-md transition active:scale-95 min-h-[44px]"
            >
              <Play className="w-4 h-4" />
              <span>{t('launchExamBtn')}</span>
            </button>
            <button
              data-testid="nav-exam-traps"
              onClick={onNavigateToExamTraps}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-emerald-card border border-[var(--accent-emerald-border)] text-[var(--accent-emerald)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{language === 'ar' ? 'تركات الوزارة (Exam Traps)' : 'Exam Traps'}</span>
            </button>
          </div>
        </div>

        {/* 02 Labs & Calculators */}
        <div className="rounded-3xl p-5 bg-[var(--glass-medium)] border border-[var(--border-subtle)] shadow-[var(--shadow-soft)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[var(--accent-emerald-dim)] text-[var(--accent-emerald)] text-xs font-black">
              02
            </span>
            <h2 className="text-sm font-black text-[var(--fg-primary)]">
              {language === 'ar' ? 'المختبرات والحاسبات' : 'Labs & Calculators'}
            </h2>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <button
              data-testid="nav-formula-lab"
              onClick={onNavigateToFormulaLab}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-emerald-card border border-[var(--accent-emerald-border)] text-[var(--accent-emerald)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <Calculator className="w-4 h-4" />
              <span>{t('bioLabBtn')}</span>
            </button>
            <button
              data-testid="nav-biology-calculators"
              onClick={onNavigateToBiologyCalculators}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-emerald-card border border-[var(--accent-emerald-border)] text-[var(--accent-emerald)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <Dna className="w-4 h-4" />
              <span>{language === 'ar' ? 'حاسبات الأحياء (Calculators)' : 'Biology Calculators'}</span>
            </button>
            <button
              data-testid="nav-spatial-hud"
              onClick={() => onNavigateToSpatialHud?.()}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-card border border-[var(--accent-cyan-border)] text-[var(--accent-cyan)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Spatial HUD</span>
            </button>
          </div>
        </div>

        {/* 03 Revision & Textbook */}
        <div className="rounded-3xl p-5 bg-[var(--glass-medium)] border border-[var(--border-subtle)] shadow-[var(--shadow-soft)] space-y-3">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-full bg-[var(--accent-teal-dim)] text-[var(--accent-teal)] text-xs font-black">
              03
            </span>
            <h2 className="text-sm font-black text-[var(--fg-primary)]">
              {language === 'ar' ? 'خطة المراجعة والكتاب' : 'Revision & Textbook'}
            </h2>
          </div>
          <div className="flex flex-col gap-2 pt-1">
            <button
              data-testid="nav-revision-path"
              onClick={onNavigateToRevisionPath}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-emerald-card border border-[var(--accent-emerald-border)] text-[var(--accent-emerald)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'مسار المراجعة (Revision Path)' : 'Revision Path'}</span>
            </button>
            <button
              data-testid="nav-textbook"
              onClick={onOpenTextbookModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-card border border-[var(--accent-cyan-border)] text-[var(--accent-cyan)] font-bold text-xs transition active:scale-95 min-h-[44px]"
            >
              <Download className="w-4 h-4" />
              <span>{t('textbookBtn')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Bento Grid: Chapter & Curriculum Units Overview */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-accent-cyan" />
              <h2 className="text-lg md:text-xl font-bold text-[var(--fg-primary)] tracking-tight">
                {t('curriculumBentoTitle')}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">{t('curriculumBentoSub')}</p>
          </div>

          {/* Unit Filter Tabs */}
          <div role="tablist" aria-label="تصفية الوحدات" className="flex items-center gap-1.5 p-1 rounded-2xl glass-card border border-accent-cyan-border text-xs font-bold self-start sm:self-auto">
            <button
              role="tab"
              aria-selected={selectedUnit === 'ALL'}
              onClick={() => setSelectedUnit('ALL')}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedUnit === 'ALL'
                  ? 'glass-card text-accent-cyan shadow-sm border border-accent-cyan-border'
                  : 'bg-[var(--glass-medium)] text-[var(--fg-primary)] hover:bg-[var(--accent-cyan-dim)]'
              }`}
            >
              {t('allFilter')}
            </button>
            <button
              role="tab"
              aria-selected={selectedUnit === 'UNIT_1'}
              onClick={() => setSelectedUnit('UNIT_1')}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedUnit === 'UNIT_1'
                  ? 'glass-card text-accent-cyan shadow-sm border border-accent-cyan-border'
                  : 'bg-[var(--glass-medium)] text-[var(--fg-primary)] hover:bg-[var(--accent-cyan-dim)]'
              }`}
            >
              {language === 'ar' ? 'الوحدة 1' : 'Unit 1'}
            </button>
            <button
              role="tab"
              aria-selected={selectedUnit === 'UNIT_2'}
              onClick={() => setSelectedUnit('UNIT_2')}
              className={`px-3 py-1.5 rounded-xl transition ${
                selectedUnit === 'UNIT_2'
                  ? 'glass-card text-accent-cyan shadow-sm border border-accent-cyan-border'
                  : 'bg-[var(--glass-medium)] text-[var(--fg-primary)] hover:bg-[var(--accent-cyan-dim)]'
              }`}
            >
              {language === 'ar' ? 'الوحدة 2' : 'Unit 2'}
            </button>
          </div>
        </div>

        {/* Bento Grid Layout of Topics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTopics.map((topic) => {
            const chapter = CHAPTERS.find((c) => c.id === topic.chapterId);
            const mastery = topicMasteries.find((m) => m.topicId === topic.id);
            const isMastered = (mastery?.stability || 0) >= 7;

            return (
              <div
                key={topic.id}
                className="group relative rounded-3xl glass-card border border-[var(--accent-cyan-border)] hover:bg-[var(--bg-secondary)] hover:border-[var(--accent-cyan-border)] p-5 md:p-6 transition-all duration-200 shadow-[var(--shadow-soft)] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  {/* Top Bar: Chapter + High-Yield badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700/60 flex items-center justify-center">
                        {chapter ? (
                          getChapterIcon(chapter.iconName)
                        ) : (
                          <Sparkles className="w-4 h-4 text-accent-cyan" />
                        )}
                      </div>
                      <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                        {topic.unit === 'UNIT_1'
                          ? language === 'ar'
                            ? 'الوحدة الأولى'
                            : 'Unit 1'
                          : language === 'ar'
                            ? 'الوحدة الثانية'
                            : 'Unit 2'}
                      </span>
                    </div>

                    {topic.highYieldFlag && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full glass-emerald-card text-amber-300 border border border-accent-cyan-border">
                        {t('highYieldBadge')}
                      </span>
                    )}
                  </div>

                  {/* Dual Language Titles */}
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-slate-100 group-hover:text-accent-cyan transition line-clamp-2">
                      {language === 'ar' ? topic.arabicTitle : topic.title}
                    </h3>
                    <p className="text-xs text-slate-300 font-medium line-clamp-1">
                      {language === 'ar' ? topic.title : topic.arabicTitle}
                    </p>
                  </div>

                  {/* Topic Summary */}
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                    {topic.summary}
                  </p>
                </div>

                {/* Direct Action Grid (4 Actions) */}
                <div className="space-y-3 pt-2 border-t border-slate-800/60">
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    {/* Practice Questions */}
                    <button
                      onClick={() => onNavigateToPractice(topic.id)}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl glass-card hover:glass-card text-accent-cyan border border-accent-cyan-border transition active:scale-95"
                    >
                      <Zap className="w-3.5 h-3.5 text-accent-cyan" />
                      <span>{t('btnSolve')}</span>
                    </button>

                    {/* FSRS Flashcards */}
                    <button
                      onClick={() => onNavigateToFsrs(topic.id)}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl glass-card border border-accent-cyan-border text-accent-cyan transition active:scale-95"
                    >
                      <Layers className="w-3.5 h-3.5 text-accent-cyan" />
                      <span>{t('btnCards')}</span>
                    </button>

                    {/* Detailed Breakdown / Lab */}
                    <button
                      onClick={() => onNavigateToTopic(topic.id)}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700/80 text-slate-200 border border-slate-700 transition active:scale-95"
                    >
                      <Activity className="w-3.5 h-3.5 text-accent-emerald" />
                      <span>{t('btnExplore')}</span>
                    </button>

                    {/* Download Ministry PDF */}
                    <button
                      onClick={onOpenTextbookModal}
                      className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl glass-card hover:glass-card text-accent-emerald border border-accent-emerald-border transition active:scale-95 min-h-[44px]"
                     >
                      <Download className="w-3.5 h-3.5 text-accent-emerald" />
                      <span>{t('btnDownloadPdf')}</span>
                    </button>
                  </div>

                  {/* FSRS Retention Indicator Footer */}
                  <div className="flex items-center justify-between text-[11px] text-slate-200 pt-1">
                    <span className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-accent-emerald" />
                      {language === 'ar' ? 'الاستقرار التكراري:' : <><bdi dir="ltr">FSRS</bdi> Stability:</>}
                    </span>
                    <span
                      className={`font-bold ${isMastered ? 'text-accent-emerald' : 'text-slate-200'}`}
                    >
                      {mastery ? `${mastery.stability.toFixed(1)}d` : '3.0d'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Bio-Fabrication / Automation HUD */}
      <div className="glass-panel glass-panel-hot rounded-3xl p-6 md:p-7 relative overflow-hidden hud-grid">
        <div className="absolute top-0 right-0 -me-16 -mt-16 w-80 h-80 rounded-full bg-glass-dim blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-cyan" />
            <h2 className="text-lg md:text-xl font-bold text-[var(--fg-primary)] tracking-tight">
              {language === 'ar' ? 'لوحة Bio-Fabrication / الأتمتة' : 'Bio-Fabrication / Automation HUD'}
            </h2>
          </div>
          <p className="text-xs text-slate-200">
            {language === 'ar'
              ? 'مراقبة 3D Biology وحالة الأتمتة (n8n) وFSRS وذاكرة النظام.'
              : '3D Biology, automation (n8n) status, FSRS engine, and system memory telemetry.'}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: language === 'ar' ? '3D Biology' : '3D Biology', value: 'ACTIVE', color: 'text-accent-cyan' },
              { label: language === 'ar' ? 'الأتمتة' : 'Automation', value: 'READY', color: 'text-accent-emerald' },
              { label: language === 'ar' ? 'FSRS' : 'FSRS Engine', value: 'v4.5', color: 'text-accent-emerald' },
              { label: language === 'ar' ? 'الذاكرة' : 'Memory', value: '<128MB', color: 'text-amber-300' },
            ].map((s) => (
              <div
                key={s.label}className="rounded-2xl glass-card border border-slate-700/60 p-3 text-center"
                >
                <div className="text-[10px] font-bold text-slate-200 uppercase tracking-wider">
                  {s.label}
                </div>
                <div className={`text-sm font-black ${s.color} mt-1`}>{s.value}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2 text-[11px] text-slate-200">
            <span>
              {language === 'ar' ? 'المطور:' : 'Developer:'}{' '}
              <span className="text-slate-200 font-bold">Alyselim</span>
            </span>
            <span>📱 +201119886662</span>
          </div>
        </div>
      </div>

      {/* 4. Gamification & Wellbeing Banner */}
      <GamificationBanner profile={profile} />
    </div>
  );
};
