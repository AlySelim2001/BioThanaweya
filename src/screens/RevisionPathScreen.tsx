import React, { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, BookOpen, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { SUB_TOPICS } from '../services/curriculumRepository';
import {
  buildRevisionPath,
  createProgress,
  clampIndex,
  nextIndex,
  prevIndex,
  isLastStep,
  getStep,
  type RevisionPath,
  type RevisionProgress,
} from '../features/revision-path';

interface RevisionPathScreenProps {
  onBack: () => void;
  initialTopicId?: string;
}

export const RevisionPathScreen: React.FC<RevisionPathScreenProps> = ({ onBack, initialTopicId }) => {
  const { isRtl } = useLanguage();
  const [topicId, setTopicId] = useState<string>(initialTopicId || 'sarcomere_contraction');
  const path: RevisionPath = useMemo(() => buildRevisionPath(topicId), [topicId]);
  const [progress, setProgress] = useState<RevisionProgress>(() => createProgress(path.steps.length));

  // Reset progress when topic changes
  React.useEffect(() => {
    setProgress(createProgress(path.steps.length));
  }, [path.steps.length]);

  const currentIndex = clampIndex(progress.currentIndex, path.steps.length);
  const step = getStep(path, currentIndex);

  const handleNext = () => {
    setProgress((p) => {
      const completed = new Set(p.completed);
      completed.add(currentIndex);
      return { currentIndex: nextIndex(currentIndex, path.steps.length), completed };
    });
  };

  const handlePrev = () => {
    setProgress((p) => ({ ...p, currentIndex: prevIndex(currentIndex) }));
  };

  const handleSelectTopic = (id: string) => {
    setTopicId(id);
  };

  return (
    <div
      data-testid="screen-revision-path"
      aria-label="Graduated Revision Path"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-in fade-in duration-300"
      dir={isRtl ? 'rtl' : 'ltr'}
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
        <div className="flex-1">
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-400" />
            Graduated Revision Path
          </h1>
          <p className="text-xs text-slate-200">
            Scaffolded flow: Concept Summary → Exam Trap Check → Active Recall → Practice
          </p>
        </div>
      </div>

      {/* Topic selector */}
      <div className="rounded-2xl border border-slate-800 bg-[#0E1A35]/80 p-4">
        <label className="text-xs font-bold text-slate-200 block mb-2">Topic</label>
        <select
          data-testid="revision-topic-select"
          value={topicId}
          onChange={(e) => handleSelectTopic(e.target.value)}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400"
        >
          {SUB_TOPICS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Step progress */}
      <div className="flex items-center gap-2">
        {path.steps.map((s, idx) => (
          <div
            key={s.id}
            data-testid={`revision-step-dot-${idx}`}
            className={`h-2 flex-1 rounded-full transition ${idx <= currentIndex ? 'bg-purple-500' : 'bg-slate-700'} ${
              progress.completed.has(idx) ? 'bg-emerald-500' : ''
            }`}
          />
        ))}
      </div>

      {/* Step card */}
      {step && (
        <div className="rounded-2xl border border-slate-800 bg-[#0E1A35]/80 p-6 space-y-4 shadow-lg">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Step {currentIndex + 1} of {path.steps.length}
            </span>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              {step.kind === 'summary' && <BookOpen className="w-5 h-5 text-cyan-400" />}
              {step.kind === 'trap' && <AlertTriangle className="w-5 h-5 text-amber-400" />}
              {step.kind === 'recall' && <BookOpen className="w-5 h-5 text-purple-400" />}
              {step.kind === 'practice' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
              {step.title}
            </h2>
          </div>

          <div className="text-sm text-slate-100 leading-relaxed whitespace-pre-line" dir="ltr">
            {step.body}
          </div>

          {step.hint && (
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200" dir="ltr">
              <strong>Hint / Answer: </strong>
              {step.hint}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          data-testid="revision-prev"
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 disabled:opacity-30 hover:text-white transition min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Previous
        </button>
        <button
          data-testid="revision-next"
          onClick={handleNext}
          disabled={isLastStep(currentIndex, path.steps.length)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm transition min-h-[44px]"
        >
          Next
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
