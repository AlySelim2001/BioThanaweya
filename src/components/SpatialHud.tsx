import React, { useState, useMemo } from 'react';
import { Activity, Dna, FlaskConical, Sparkles, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export interface SpatialHudHotspot {
  id: string;
  label: string;
  title: string;
  description: string;
  metric: string;
  color: string;
  icon: React.ReactNode;
  position: { top: string; left: string; depth: number };
}

export interface SpatialHudProps {
  hotspots?: SpatialHudHotspot[];
  className?: string;
}

const defaultHotspots = (language: 'ar' | 'en'): SpatialHudHotspot[] => [
  {
    id: 'cell',
    label: language === 'ar' ? 'الخلية' : 'Cell',
    title: language === 'ar' ? 'الخلية حجرة الحياة' : 'The Cell — Unit of Life',
    description:
      language === 'ar'
        ? 'الغشاء البلازمي والسيتوبلازم والعضيات والنواة — تفاعل ATP وDNA في بيئة خلوية متكاملة.'
        : 'Membrane, cytoplasm, organelles and nucleus. ATP and DNA interact in an aqueous medium.',
    metric: 'ATP · 10⁶ / s',
    color: 'cyan',
    icon: <FlaskConical className="w-4 h-4" />,
    position: { top: '18%', left: '22%', depth: 20 },
  },
  {
    id: 'dna',
    label: language === 'ar' ? 'DNA' : 'DNA',
    title: language === 'ar' ? 'DNA — الشفرة الوراثية' : 'DNA — Genetic Code',
    description:
      language === 'ar'
        ? 'مزدوجة الحلزون، قواعد A=T و G=C، 10 أزواج قواعد لكل لفة.'
        : 'Double helix, A=T and G=C pairing, 10 base pairs per turn.',
    metric: 'bp · 3×10⁹',
    color: 'emerald',
    icon: <Dna className="w-4 h-4" />,
    position: { top: '28%', left: '68%', depth: 40 },
  },
  {
    id: 'sarcomere',
    label: language === 'ar' ? 'Sarcomere' : 'Sarcomere',
    title: language === 'ar' ? 'Sarcomere — قطعة عضلية' : 'Sarcomere — Muscle Fiber',
    description:
      language === 'ar'
        ? 'أشرطة A ثابتة، I تتقلص، H تختفي في انقباض تام.'
        : 'A-bands stay constant, I-bands shrink, H-zone vanishes on full contraction.',
    metric: 'Z · n+1',
    color: 'teal',
    icon: <Activity className="w-4 h-4" />,
    position: { top: '62%', left: '30%', depth: 10 },
  },
  {
    id: 'protein',
    label: language === 'ar' ? 'mRNA' : 'mRNA',
    title: language === 'ar' ? 'تخليق البروتين' : 'Protein Synthesis',
    description:
      language === 'ar'
        ? 'كودونات ثلاثية، AUG كودون البداية، tRNA يجلب الأحماض الأمينية.'
        : 'Triplet codons, AUG start codon, tRNA delivers amino acids.',
    metric: 'codons · 3 nt',
    color: 'amber',
    icon: <Zap className="w-4 h-4" />,
    position: { top: '58%', left: '72%', depth: 30 },
  },
  {
    id: 'photosynthesis',
    label: language === 'ar' ? 'التمثيل الضوئي' : 'Photosynthesis',
    title: language === 'ar' ? 'البلاستيدات الخضراء' : 'Chloroplasts',
    description:
      language === 'ar'
        ? 'تحويل الطاقة الضوئية إلى طاقة كيميائية في الغشاء التيلكوئيدي.'
        : 'Convert light energy into chemical energy across thylakoid membranes.',
    metric: 'ATP · NADPH',
    color: 'emerald',
    icon: <Sparkles className="w-4 h-4" />,
    position: { top: '40%', left: '48%', depth: 50 },
  },
  {
    id: 'neuron',
    label: language === 'ar' ? 'Neuron' : 'Neuron',
    title: language === 'ar' ? 'الخلية العصبية' : 'Neuron',
    description:
      language === 'ar'
        ? 'جهد الفعل، غشاء myelin، synapse وناقلات كيميائية.'
        : 'Action potential, myelin sheath, synapse and chemical transmitters.',
    metric: 'mV · -70',
    color: 'cyan',
    icon: <Activity className="w-4 h-4" />,
    position: { top: '78%', left: '52%', depth: 15 },
  },
];

const colorClasses: Record<string, string> = {
  cyan: 'border-[var(--accent-cyan-border)] text-[var(--accent-cyan)]',
  emerald: 'border-[var(--accent-emerald-border)] text-[var(--accent-emerald)]',
  teal: 'border-[var(--accent-teal-border)] text-[var(--accent-teal)]',
  amber: 'border-amber-500/40 text-amber-300',
};

export const SpatialHud: React.FC<SpatialHudProps> = ({ hotspots, className }) => {
  const { language, isRtl } = useLanguage();
  const items = useMemo(() => hotspots ?? defaultHotspots(language), [hotspots, language]);
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '');
  const [expanded, setExpanded] = useState<boolean>(true);

  const active = items.find((h) => h.id === activeId) ?? items[0];

  return (
    <section
      data-testid="spatial-hud"
      aria-label={language === 'ar' ? 'لوحة 3D التفاعلية' : 'Interactive 3D spatial HUD'}
      className={`relative rounded-3xl glass-card border border-[var(--accent-cyan-border)] overflow-hidden spatial-hud ${className ?? ''}`}
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{ paddingBlockEnd: 'max(1.5rem, env(safe-area-inset-bottom, 0px))' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[var(--accent-cyan)]" />
          <h2 className="text-lg md:text-xl font-bold text-[var(--fg-primary)] tracking-tight">
            {language === 'ar' ? 'لوحة 3D التفاعلية (HUD)' : 'Interactive 3D Spatial HUD'}
          </h2>
        </div>
        <span className="text-[10px] font-bold text-[var(--fg-muted)] uppercase tracking-wider">
          {language === 'ar' ? 'لمس للتفاصيل' : 'Tap hotspots'}
        </span>
      </div>

      {/* Spatial viewport */}
      <div
        className="relative mx-4 mb-4 rounded-2xl bg-[var(--bg-primary)]/60 border border-[var(--border-subtle)] spatial-hud-viewport"
        style={{
          height: '360px',
          perspective: '1000px',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Central core panel */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl glass-card border border-[var(--accent-cyan-border)] px-4 py-3 text-center shadow-[var(--shadow-glow)]"
          style={{ transform: 'translateZ(0px)', minWidth: '120px' }}
        >
          <div className="text-[10px] font-bold text-[var(--fg-muted)] uppercase tracking-wider">
            {language === 'ar' ? 'النواة' : 'Core'}
          </div>
          <div className="text-sm font-black text-[var(--accent-cyan)]">BioSystem</div>
        </div>

        {/* Hotspots */}
        {items.map((h) => {
          const isActive = h.id === activeId;
          return (
            <button
              key={h.id}
              type="button"
              data-testid={`hotspot-${h.id}`}
              aria-pressed={isActive}
              aria-expanded={isActive && expanded}
              aria-controls={`spatial-detail-${h.id}`}
              onClick={() => {
                setActiveId(h.id);
                setExpanded(true);
              }}
              className={`absolute spatial-hotspot flex items-center gap-1.5 px-2.5 py-1.5 rounded-full glass-card text-xs font-bold transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-cyan)] ${colorClasses[h.color] ?? colorClasses.cyan} ${isActive ? 'spatial-hotspot-active scale-105 shadow-[var(--shadow-glow)]' : 'hover:scale-105'}`}
              style={{
                top: h.position.top,
                left: h.position.left,
                transform: `translateZ(${h.position.depth}px)`,
                zIndex: isActive ? 20 : 10,
              }}
            >
              {h.icon}
              <span>{h.label}</span>
            </button>
          );
        })}
      </div>

      {/* Progressive detail disclosure */}
      {active && (
        <div
          id={`spatial-detail-${active.id}`}
          data-testid="spatial-detail"
          className="mx-4 mb-4 rounded-2xl glass-card border border-[var(--border-subtle)] p-4 space-y-2 transition-all"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[var(--fg-primary)]">{active.title}</h3>
            <button
              type="button"
              data-testid="spatial-detail-toggle"
              onClick={() => setExpanded((v) => !v)}
              className="text-[11px] font-bold text-[var(--accent-cyan)] hover:underline"
              aria-expanded={expanded}
            >
              {expanded
                ? language === 'ar'
                  ? 'إخفاء'
                  : 'Hide'
                : language === 'ar'
                  ? 'عرض'
                  : 'Show'}
            </button>
          </div>
          {expanded && (
            <div className="space-y-2">
              <p className="text-xs text-[var(--fg-muted)] leading-relaxed">{active.description}</p>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[var(--accent-cyan-dim)] text-[var(--accent-cyan)] text-[11px] font-bold">
                <Sparkles className="w-3 h-3" />
                <bdi dir="ltr">{active.metric}</bdi>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

export default SpatialHud;

// Aliases for discoverability by consumers/tests.
export const SpatialHudView = SpatialHud;
export const SpatialDashboard = SpatialHud;
export const InteractiveSpatialView = SpatialHud;
export const AnatomicalSpatialHud = SpatialHud;