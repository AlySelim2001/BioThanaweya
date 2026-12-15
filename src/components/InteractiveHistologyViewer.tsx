import React, { useMemo, useState } from 'react';
import { Sparkles, Compass, CheckCircle2, AlertCircle } from 'lucide-react';
import { nativeBridge } from '../services/nativeBridge';

interface Hotspot {
  id: string;
  x: number;
  y: number;
  arName: string;
  enName: string;
  functionAr: string;
  examTipAr: string;
}

interface HistologySlide {
  id: 'sarcomere' | 'ovary' | 'nephron';
  arTitle: string;
  enTitle: string;
  magnification: string;
  hotspots: Hotspot[];
}

const SLIDES: HistologySlide[] = [
  {
    id: 'sarcomere',
    arTitle: 'القطعة العضلية (Sarcomere)',
    enTitle: 'Skeletal Muscle Ultrastructure',
    magnification: 'EM 45,000x',
    hotspots: [
      {
        id: 'z_line',
        x: 52,
        y: 110,
        arName: 'خط Z الداكن',
        enName: 'Z-Line (Z-Disc)',
        functionAr: 'ينصّف المنطقة المضيئة (I) وتثبت فيه خيوط الأكتين.',
        examTipAr: 'عدد القطع العضلية = عدد خطوط Z - 1.',
      },
      {
        id: 'i_band',
        x: 105,
        y: 70,
        arName: 'المنطقة المضيئة (I)',
        enName: 'Isotropic I-Band',
        functionAr: 'تتكون من خيوط الأكتين البروتينية الرفيعة فقط.',
        examTipAr: 'يقل طولها عند الانقباض بسبب تداخل خيوط الأكتين مع الميوسين.',
      },
      {
        id: 'a_band',
        x: 200,
        y: 52,
        arName: 'المنطقة الداكنة (A)',
        enName: 'Anisotropic A-Band',
        functionAr: 'تضم خيوط الميوسين السميكة والمتداخلة مع الأكتين.',
        examTipAr: 'يبقى طولها ثابتاً أثناء الانقباض والانبساط.',
      },
      {
        id: 'h_zone',
        x: 200,
        y: 110,
        arName: 'المنطقة شبه المضيئة (H)',
        enName: 'H-Zone',
        functionAr: 'تحتوي على خيوط الميوسين فقط في منتصف القطعة العضلية.',
        examTipAr: 'تقل أو تختفي تماماً عند الانقباض التام للعضلة.',
      },
    ],
  },
  {
    id: 'ovary',
    arTitle: 'قطاع عرضي في المبيض',
    enTitle: 'Mammalian Ovary Histology',
    magnification: 'LM 100x',
    hotspots: [
      {
        id: 'primary_follicle',
        x: 92,
        y: 76,
        arName: 'حويصلة جراف الناضجة',
        enName: 'Developing Follicle',
        functionAr: 'تحتوي على البويضة وتفرز هرمون الإستروجين بتأثير FSH.',
        examTipAr: 'يتم تحفيز نموها بهرمون FSH في مرحلة نضج البويضة.',
      },
      {
        id: 'graafian_follicle',
        x: 185,
        y: 95,
        arName: 'البويضة المتحررة',
        enName: 'Graafian Follicle',
        functionAr: 'تتحرر من حويصلة جراف في عملية التبويض.',
        examTipAr: 'تتحرر في اليوم 14 بتأثير هرمون LH لتفجير حويصلة جراف.',
      },
      {
        id: 'corpus_luteum',
        x: 300,
        y: 118,
        arName: 'الجسم الأصفر',
        enName: 'Corpus Luteum',
        functionAr: 'يتكون من بقايا حويصلة جراف ويفرز البروجستيرون.',
        examTipAr: 'يستمر حتى الشهر الثالث للحمل ثم تحل المشيمة محله.',
      },
    ],
  },
  {
    id: 'nephron',
    arTitle: 'الوحدة الكلوية (النفرون)',
    enTitle: 'Renal Corpuscle & Nephron',
    magnification: 'LM 400x',
    hotspots: [
      {
        id: 'glomerulus',
        x: 105,
        y: 105,
        arName: 'محفظة بومان (الترشيح)',
        enName: 'Glomerulus',
        functionAr: 'ترشح الماء والأملاح والجلوكوز واليوريا من بلازما الدم.',
        examTipAr: 'لا تمر البروتينات الكبيرة أو خلايا الدم في الحالة الطبيعية.',
      },
      {
        id: 'bowman',
        x: 72,
        y: 66,
        arName: 'الأنبوبة الملتفة',
        enName: "Bowman's Capsule",
        functionAr: 'تعيد امتصاص الجلوكوز والماء والأملاح اللازمة للجسم.',
        examTipAr: 'يتم إعادة امتصاص الجلوكوز بالكامل في الأصحاء.',
      },
      {
        id: 'collecting_duct',
        x: 318,
        y: 110,
        arName: '??الجسم الأصفر??',
        enName: 'Collecting Duct',
        functionAr: 'تعيد امتصاص الماء وتركيز البول تحت تأثير هرمون ADH.',
        examTipAr: 'يزيد هرمون ADH نفاذية القناة الجامعة للماء فيقل حجم البول.',
      },
    ],
  },
];

export const InteractiveHistologyViewer: React.FC = () => {
  const [slideId, setSlideId] = useState<HistologySlide['id']>('sarcomere');
  const [mode, setMode] = useState<'explore' | 'quiz'>('explore');
  const [zoom, setZoom] = useState<number>(1);
  const [selectedSpotId, setSelectedSpotId] = useState<string>('z_line');
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  const slide = useMemo(
    () => SLIDES.find((s) => s.id === slideId) ?? SLIDES[0],
    [slideId]
  );

  const activeSpot = useMemo(
    () => slide.hotspots.find((h) => h.id === selectedSpotId) ?? slide.hotspots[0],
    [slide, selectedSpotId]
  );

  const quizTarget = slide.hotspots[quizIndex % slide.hotspots.length];

  const handleSlideSwitch = (id: HistologySlide['id']) => {
    const nextSlide = SLIDES.find((s) => s.id === id) ?? SLIDES[0];
    setSlideId(id);
    setSelectedSpotId(nextSlide.hotspots[0].id);
    setZoom(1);
    setQuizIndex(0);
    setQuizFeedback(null);
    void nativeBridge.hapticTap();
  };

  const handleHotspotClick = (spot: Hotspot) => {
    if (mode === 'explore') {
      setSelectedSpotId(spot.id);
      void nativeBridge.hapticTap();
      return;
    }

    const isCorrect = spot.id === quizTarget.id;
    setQuizFeedback(isCorrect ? 'correct' : 'wrong');
    void nativeBridge.hapticResult(isCorrect);
    if (isCorrect) {
      setQuizScore((s) => s + 1);
      setTimeout(() => {
        setQuizIndex((i) => i + 1);
        setQuizFeedback(null);
      }, 850);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 p-4 md:p-6 rounded-3xl bg-slate-900/70 border border-slate-800 backdrop-blur-md" dir="rtl">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-teal-400 text-xs font-bold">
            <Sparkles className="w-4 h-4" />
            <span>المجهر النسيجي HD • {slide.magnification}</span>
          </div>
          <h2 className="text-lg md:text-xl font-black text-white mt-0.5">{slide.arTitle}</h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('explore');
              setQuizFeedback(null);
              void nativeBridge.hapticTap();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition min-h-[40px] ${
              mode === 'explore'
                ? 'bg-teal-500/20 border-teal-400 text-teal-200'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Compass className="w-4 h-4" />
            استكشاف
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('quiz');
              setQuizIndex(0);
              setQuizScore(0);
              setQuizFeedback(null);
              void nativeBridge.hapticTap();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition min-h-[40px] ${
              mode === 'quiz'
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            اختبار سريع
          </button>
        </div>
      </div>

      {/* Slide Selector */}
      <div className="flex flex-wrap gap-2">
        {SLIDES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSlideSwitch(s.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
              s.id === slide.id
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {s.arTitle}
          </button>
        ))}
      </div>

      {/* Quiz Prompt Banner */}
      {mode === 'quiz' && (
        <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs md:text-sm text-amber-100">
            <span className="font-bold text-amber-300">حدد على الرسم: </span>
            {quizTarget.arName} ({quizTarget.enName})
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            {quizFeedback === 'correct' && (
              <span className="text-emerald-400 flex items-center gap-1 font-bold">
                <CheckCircle2 className="w-4 h-4" /> الأنبوبة الملتفة
              </span>
            )}
            {quizFeedback === 'wrong' && (
              <span className="text-rose-400 flex items-center gap-1 font-bold">
                <AlertCircle className="w-4 h-4" /> حاول مرة أخرى
              </span>
            )}
            <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-teal-300">
              النقاط: {quizScore}
            </span>
          </div>
        </div>
      )}

      {/* HD Microscope Viewport */}
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 border border-slate-800 p-3">
        <div className="overflow-auto max-h-[340px] flex items-center justify-center">
          <svg
            viewBox="0 0 400 220"
            className="w-full max-w-[680px] transition-transform duration-200 origin-center"
            style={{ transform: `scale(${zoom})` }}
            aria-label={slide.arTitle}
          >
            <defs>
              <radialGradient id="microscopeVignette" cx="50%" cy="50%" r="60%">
                <stop offset="65%" stopColor="#0f172a" stopOpacity="0" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0.85" />
              </radialGradient>
            </defs>

            <rect width="400" height="220" rx="18" fill="#0b1324" />

            {/* Slide-specific HD Vector Anatomy */}
            {slide.id === 'sarcomere' && (
              <g>
                {/* Z-Lines */}
                <line x1="52" y1="40" x2="52" y2="180" stroke="#38bdf8" strokeWidth="5" />
                <line x1="348" y1="40" x2="348" y2="180" stroke="#38bdf8" strokeWidth="5" />
                {/* Actin thin filaments */}
                {[55, 85, 115, 145, 165].map((y) => (
                  <g key={y}>
                    <line x1="52" y1={y} x2="170" y2={y} stroke="#2dd4bf" strokeWidth="3" />
                    <line x1="230" y1={y} x2="348" y2={y} stroke="#2dd4bf" strokeWidth="3" />
                  </g>
                ))}
                {/* Myosin thick filaments */}
                {[70, 100, 130, 155].map((y) => (
                  <line key={y} x1="125" y1={y} x2="275" y2={y} stroke="#f43f5e" strokeWidth="7" strokeLinecap="round" />
                ))}
              </g>
            )}

            {slide.id === 'ovary' && (
              <g>
                <ellipse cx="200" cy="110" rx="165" ry="85" fill="#1e1b4b" stroke="#818cf8" strokeWidth="2.5" />
                <circle cx="92" cy="76" r="18" fill="#312e81" stroke="#38bdf8" strokeWidth="2" />
                <circle cx="92" cy="76" r="6" fill="#e0f2fe" />
                <circle cx="185" cy="95" r="36" fill="#0f766e" fillOpacity="0.45" stroke="#2dd4bf" strokeWidth="3" />
                <circle cx="195" cy="95" r="11" fill="#fde68a" />
                <path d="M270 95 Q300 68 332 102 Q342 142 296 150 Q262 135 270 95 Z" fill="#ca8a04" fillOpacity="0.7" stroke="#facc15" strokeWidth="2.5" />
              </g>
            )}

            {slide.id === 'nephron' && (
              <g>
                <path d="M125 65 C60 50, 48 160, 125 150" fill="none" stroke="#38bdf8" strokeWidth="10" strokeLinecap="round" />
                <circle cx="105" cy="105" r="24" fill="#be123c" fillOpacity="0.6" stroke="#fb7185" strokeWidth="2.5" />
                <path d="M125 110 C175 65, 200 175, 245 110 C275 75, 290 110, 318 110" fill="none" stroke="#2dd4bf" strokeWidth="8" strokeLinecap="round" />
                <line x1="318" y1="35" x2="318" y2="190" stroke="#a855f7" strokeWidth="14" strokeLinecap="round" />
              </g>
            )}

            <rect width="400" height="220" rx="18" fill="url(#microscopeVignette)" pointerEvents="none" />

            {/* Interactive Hotspots */}
            {slide.hotspots.map((spot) => {
              const isSelected = mode === 'explore' && spot.id === activeSpot.id;
              return (
                <g
                  key={spot.id}
                  onClick={() => handleHotspotClick(spot)}
                  className="cursor-pointer"
                  role="button"
                  aria-label={spot.arName}
                >
                  <circle
                    cx={spot.x}
                    cy={spot.y}
                    r={isSelected ? 13 : 10}
                    fill={isSelected ? '#14b8a6' : '#0f172a'}
                    fillOpacity="0.85"
                    stroke={isSelected ? '#ffffff' : '#2dd4bf'}
                    strokeWidth="2.5"
                  />
                  <circle cx={spot.x} cy={spot.y} r="3.5" fill="#ffffff" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Zoom Controls */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800"
              aria-label="تكبير"
            >
              <span className="text-sm font-black leading-none">+</span>
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800"
              aria-label="تصغير"
            >
              <span className="text-sm font-black leading-none">+</span>
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800"
              aria-label="الأنبوبة الملتفة"
            >
              <span className="text-xs font-bold leading-none">1x</span>
            </button>
          </div>
          <span className="text-xs font-mono text-teal-300">استكشاف: {zoom.toFixed(1)}x</span>
        </div>
      </div>

      {/* Selected Structure Details Card */}
      {mode === 'explore' && (
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm md:text-base font-black text-teal-300">{activeSpot.arName}</h3>
            <span className="text-xs font-mono text-slate-400">{activeSpot.enName}</span>
          </div>
          <p className="text-xs md:text-sm text-slate-200 leading-relaxed">{activeSpot.functionAr}</p>
          <p className="text-xs text-amber-300 font-semibold pt-1">
            ملاحظة امتحانية: {activeSpot.examTipAr}
          </p>
        </div>
      )}
    </div>
  );
};
