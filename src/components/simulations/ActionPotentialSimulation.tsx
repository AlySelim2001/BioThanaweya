import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Sparkles } from 'lucide-react';
import { nativeBridge } from '../../services/nativeBridge';

interface PhaseInfo {
  id: string;
  arTitle: string;
  voltage: number;
  naGate: 'مغلقة' | 'مفتوحة (دخول Na+)' | 'غير نشطة';
  kGate: 'مغلقة' | 'مفتوحة (خروج K+)';
  note: string;
  color: string;
}

function getPhaseAtTime(tMs: number, stimulated: boolean): PhaseInfo {
  if (!stimulated) {
    return {
      id: 'subthreshold',
      arTitle: 'مؤثر ضعيف (أقل من العتبة)',
      voltage: Math.round(-70 + 8 * Math.exp(-Math.pow((tMs - 1.2) / 0.5, 2))),
      naGate: 'مغلقة',
      kGate: 'مغلقة',
      note: 'المؤثر أقل من مستوى العتبة (-55mV)، لذلك لا يتولد سيال عصبي (قانون الكل أو لا شيء).',
      color: '#94a3b8',
    };
  }

  if (tMs < 0.8) {
    return {
      id: 'resting',
      arTitle: 'حالة الراحة (الاستقطاب)',
      voltage: -70,
      naGate: 'مغلقة',
      kGate: 'مغلقة',
      note: 'الغشاء مستقطب بفعل مضخة Na+/K+ والنفاذية الاختيارية للغشاء.',
      color: '#38bdf8',
    };
  }
  if (tMs < 1.3) {
    const p = (tMs - 0.8) / 0.5;
    return {
      id: 'threshold',
      arTitle: 'الوصول لمستوى العتبة',
      voltage: Math.round(-70 + p * 15),
      naGate: 'مفتوحة (دخول Na+)',
      kGate: 'مغلقة',
      note: 'تفتح قنوات الصوديوم الحساسة للجهد عند -55mV.',
      color: '#f59e0b',
    };
  }
  if (tMs < 2.2) {
    const p = (tMs - 1.3) / 0.9;
    return {
      id: 'depolarization',
      arTitle: 'إزالة الاستقطاب (Depolarization)',
      voltage: Math.round(-55 + p * 95),
      naGate: 'مفتوحة (دخول Na+)',
      kGate: 'مغلقة',
      note: 'تندفع أيونات Na+ للداخل فينعكس فرق الجهد إلى (+40mV).',
      color: '#10b981',
    };
  }
  if (tMs < 3.4) {
    const p = (tMs - 2.2) / 1.2;
    return {
      id: 'repolarization',
      arTitle: 'إعادة الاستقطاب (Repolarization)',
      voltage: Math.round(40 - p * 110),
      naGate: 'غير نشطة',
      kGate: 'مفتوحة (خروج K+)',
      note: 'تُغلق قنوات Na+ وتفتح قنوات K+ لخروج البوتاسيوم واستعادة السالبية.',
      color: '#a855f7',
    };
  }
  if (tMs < 4.3) {
    const p = (tMs - 3.4) / 0.9;
    const dip = Math.sin(p * Math.PI) * 12;
    return {
      id: 'hyperpolarization',
      arTitle: 'فرط الاستقطاب (فترة الجموح)',
      voltage: Math.round(-70 - dip),
      naGate: 'غير نشطة',
      kGate: 'مفتوحة (خروج K+)',
      note: 'تأخر إغلاق قنوات K+ يهبط بالجهد دون -70mV في فترة الجموح.',
      color: '#f43f5e',
    };
  }
  return {
    id: 'recovery',
    arTitle: 'العودة لجهد الراحة',
    voltage: -70,
    naGate: 'مغلقة',
    kGate: 'مغلقة',
    note: 'تعيد مضخة الصوديوم/البوتاسيوم (باستهلاك ATP) التوزيع الأيوني الأصلي.',
    color: '#38bdf8',
  };
}

export const ActionPotentialSimulation: React.FC = () => {
  const [timeMs, setTimeMs] = useState<number>(1.8);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [stimulated, setStimulated] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1);

  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTimeMs((prev) => {
        const next = prev + dt * 1.4 * speed;
        return next > 5.0 ? 0.0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const phase = useMemo(() => getPhaseAtTime(timeMs, stimulated), [timeMs, stimulated]);

  const curvePoints = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * 5.0;
      const v = getPhaseAtTime(t, stimulated).voltage;
      const x = 20 + (t / 5.0) * 360;
      const y = 140 - ((v + 90) / 140) * 115;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [stimulated]);

  const markerX = 20 + (timeMs / 5.0) * 360;
  const markerY = 140 - ((phase.voltage + 90) / 140) * 115;

  const togglePlay = () => {
    setIsPlaying((p) => !p);
    void nativeBridge.hapticTap();
  };

  const triggerStimulus = (strong: boolean) => {
    setStimulated(strong);
    setTimeMs(0);
    setIsPlaying(true);
    void nativeBridge.hapticResult(strong);
  };

  return (
    <div className="space-y-5" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base md:text-lg font-black text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            محاكاة جهد الفعل العصبي (4D)
          </h3>
          <p className="text-xs text-slate-300">
            تتبع تغير فرق الجهد وبوابات الأيونات عبر الزمن (0 – 5 ms)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => triggerStimulus(false)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition min-h-[40px] ${
              !stimulated
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            مؤثر ضعيف (-62mV)
          </button>
          <button
            type="button"
            onClick={() => triggerStimulus(true)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 min-h-[40px] ${
              stimulated
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            مؤثر كافٍ (العتبة)
          </button>
        </div>
      </div>

      <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 shadow-inner">
        <svg viewBox="0 0 400 165" className="w-full h-48 overflow-visible" aria-label="منحنى جهد الفعل">
          <line x1="20" y1="111.3" x2="380" y2="111.3" stroke="#f59e0b" strokeDasharray="4 4" strokeOpacity="0.45" />
          <text x="382" y="114" fill="#fbbf24" fontSize="9" textAnchor="start">-55mV</text>

          <line x1="20" y1="66.1" x2="380" y2="66.1" stroke="#475569" strokeDasharray="2 3" strokeOpacity="0.5" />
          <text x="382" y="69" fill="#94a3b8" fontSize="9" textAnchor="start">0mV</text>

          <polyline
            fill="none"
            stroke={phase.color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={curvePoints}
          />

          <line x1={markerX} y1="15" x2={markerX} y2="145" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="1.5" />
          <circle cx={markerX} cy={markerY} r="6" fill={phase.color} stroke="#ffffff" strokeWidth="2" />
        </svg>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="px-3 py-2 rounded-xl bg-teal-500/20 border border-teal-400/50 text-teal-200 hover:bg-teal-500/30 transition text-xs font-bold"
            aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل المحاكاة'}
          >
            {isPlaying ? 'إيقاف' : 'تشغيل'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setTimeMs(0);
              void nativeBridge.hapticTap();
            }}
            className="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition text-xs font-bold"
            aria-label="إعادة ضبط المحاكاة"
          >
            0.0ms
          </button>

          <div className="flex-1 min-w-[160px]">
            <input
              type="range"
              min={0}
              max={5}
              step={0.05}
              value={timeMs}
              onChange={(e) => {
                setIsPlaying(false);
                setTimeMs(parseFloat(e.target.value));
              }}
              aria-label="شريط زمن جهد الفعل"
              className="w-full accent-teal-400 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-200">
            <span>{timeMs.toFixed(2)} ms</span>
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 0.5 : s === 0.5 ? 2 : 1))}
              className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-700 text-teal-300"
            >
              {speed}x
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400">المرحلة الحالية</div>
          <div className="text-sm font-black mt-0.5" style={{ color: phase.color }}>
            {phase.arTitle}
          </div>
          <div className="text-[11px] font-mono text-slate-300 mt-1">
            فرق الجهد: <span className="font-bold text-white">{phase.voltage} mV</span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400">بوابات الصوديوم (Na+)</div>
          <div className="text-sm font-bold text-emerald-300 mt-0.5">{phase.naGate}</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400">بوابات البوتاسيوم (K+)</div>
          <div className="text-sm font-bold text-purple-300 mt-0.5">{phase.kGate}</div>
        </div>
      </div>

      <div className="p-3.5 rounded-2xl bg-teal-950/30 border border-teal-500/30 text-xs text-slate-200 leading-relaxed">
        <span className="font-bold text-teal-300">التفسير العلمي: </span>
        {phase.note}
      </div>
    </div>
  );
};
