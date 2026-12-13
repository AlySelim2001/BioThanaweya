import React, { useState, useMemo } from 'react';
import { ArrowLeft, Lightbulb } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  filterExamTraps,
  getExamTrapTopics,
  type ExamTrapItem,
} from '../features/exam-traps';
import type { UnitCategory } from '../types';

interface ExamTrapsScreenProps {
  onBack: () => void;
}

export const ExamTrapsScreen: React.FC<ExamTrapsScreenProps> = ({ onBack }) => {
  const { isRtl } = useLanguage();
  const [topicId, setTopicId] = useState<string>('ALL');
  const [unit, setUnit] = useState<UnitCategory | 'ALL'>('ALL');
  const [query, setQuery] = useState('');

  const topics = useMemo(() => getExamTrapTopics(), []);

  const traps = useMemo(() => {
    return filterExamTraps({
      topicId: topicId === 'ALL' ? undefined : topicId,
      unit,
      query,
    });
  }, [topicId, unit, query]);

  return (
    <div
      data-testid="screen-exam-traps"
      aria-label="Common Misconceptions and Exam Traps"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-10 space-y-6 animate-in fade-in duration-300"
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom, 0px))' }}
    >
      <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
        <button
          aria-label="Back"
          data-testid="nav-back"
          onClick={onBack}
          className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 hover:text-white transition min-h-[44px]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-amber-400" />
            Common Misconceptions & Exam Traps
          </h1>
          <p className="text-xs text-slate-200">
            Structured misconception vs scientific truth vs exam wording trap
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl glass-card border border-accent-cyan-border p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
          Filters
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            data-testid="trap-topic-filter"
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            data-testid="trap-unit-filter"
            value={unit}
            onChange={(e) => setUnit(e.target.value as UnitCategory | 'ALL')}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
          >
            <option value="ALL">All units</option>
            <option value="UNIT_1">Unit 1</option>
            <option value="UNIT_2">Unit 2</option>
          </select>
          <div className="relative">
            <input
              data-testid="trap-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search traps..."
              className="w-full ps-9 pe-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
              dir={isRtl ? 'rtl' : 'ltr'}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {traps.length === 0 && (
          <div className="text-sm text-slate-300 text-center py-8">No traps match the filters.</div>
        )}
        {traps.map((trap: ExamTrapItem) => (
          <div
            key={trap.id}
            data-testid="exam-trap-card"
            className="rounded-2xl glass-card border border-amber-500/30 bg-amber-950/30 p-5 space-y-3 hover:border-amber-400/60 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-amber-300">{trap.topicTitle}</span>
              <span className="text-[10px] font-mono text-slate-300" dir="ltr">
                {trap.unit}
              </span>
            </div>
            <div className="text-rose-400 text-xs">
              <strong>Misconception: </strong>
              <span dir="ltr">{trap.misconception}</span>
            </div>
            <div className="text-emerald-300 text-xs">
              <strong>Scientific truth: </strong>
              <span dir="ltr">{trap.scientificTruth}</span>
            </div>
            <div className="text-amber-200 text-xs italic">
              <strong>Exam warning: </strong>
              <span dir="ltr">{trap.examTrapWarning}</span>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10 text-amber-300 font-bold text-xs" dir="ltr">
              Golden rule: {trap.goldenRule}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
