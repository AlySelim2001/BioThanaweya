import React, { useState, useMemo } from 'react';
import { ArrowLeft, Calculator, Dna, AlertCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  analyzeDnaSequence,
  calculateGcContent,
  calculatePunnettSquare,
  type PunnettResult,
} from '../features/biology-calculators';

interface BiologyCalculatorsScreenProps {
  onBack: () => void;
}

type Tab = 'dna' | 'gc' | 'punnett';

export const BiologyCalculatorsScreen: React.FC<BiologyCalculatorsScreenProps> = ({ onBack }) => {
  const { isRtl } = useLanguage();
  const [tab, setTab] = useState<Tab>('dna');

  const [dnaInput, setDnaInput] = useState('ATGC');
  const [gcInput, setGcInput] = useState('ATGC');
  const [parent1, setParent1] = useState('Aa');
  const [parent2, setParent2] = useState('Aa');
  const [incompleteDominance, setIncompleteDominance] = useState(false);
  const [dominantLethal, setDominantLethal] = useState(false);

  const dnaResult = useMemo(() => {
    try {
      return { ok: true as const, value: analyzeDnaSequence(dnaInput) };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  }, [dnaInput]);

  const gcResult = useMemo(() => {
    try {
      return { ok: true as const, value: calculateGcContent(gcInput) };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  }, [gcInput]);

  const punnettResult = useMemo(() => {
    try {
      const value = calculatePunnettSquare(parent1, parent2, {
        isIncompleteDominance: incompleteDominance,
        isDominantLethal: dominantLethal,
      }) as PunnettResult;
      return { ok: true as const, value };
    } catch (error) {
      return { ok: false as const, error: error instanceof Error ? error.message : String(error) };
    }
  }, [parent1, parent2, incompleteDominance, dominantLethal]);

  return (
    <div
      data-testid="screen-biology-calculators"
      aria-label="Biology Calculators"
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
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white flex items-center gap-2">
            <Calculator className="w-6 h-6 text-amber-400" />
            Biology Calculators
          </h1>
          <p className="text-xs text-slate-200">DNA, GC content, and Punnett square tools</p>
        </div>
      </div>

      <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800">
        {[
          { id: 'dna', label: 'DNA Sequence', icon: Dna },
          { id: 'gc', label: 'GC Content', icon: Calculator },
          { id: 'punnett', label: 'Punnett Square', icon: Calculator },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              data-testid={`tab-${item.id}`}
              onClick={() => setTab(item.id as Tab)}
              className={`flex items-center gap-2 flex-1 justify-center py-2.5 rounded-lg text-xs font-bold transition ${
                tab === item.id ? 'bg-purple-500 text-white shadow-sm' : 'text-slate-200 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'dna' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E1A35]/80 p-6 space-y-4 shadow-lg">
            <label className="text-xs font-bold text-slate-200">DNA sequence (A, T, C, G):</label>
            <input
              data-testid="dna-input"
              value={dnaInput}
              onChange={(event) => setDnaInput(event.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
              placeholder="ATGC"
              dir="ltr"
            />
            {dnaResult.ok ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                  <div className="text-[11px] font-bold text-slate-200">Complement</div>
                  <div data-testid="dna-complement" className="text-xl font-mono font-black text-teal-400" dir="ltr">
                    {dnaResult.value.complement}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                  <div className="text-[11px] font-bold text-slate-200">Reverse complement</div>
                  <div className="text-xl font-mono font-black text-purple-400" dir="ltr">
                    {dnaResult.value.reverseComplement}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                  <div className="text-[11px] font-bold text-slate-200">mRNA transcription</div>
                  <div className="text-xl font-mono font-black text-cyan-400" dir="ltr">
                    {dnaResult.value.rna}
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card border border-accent-cyan-border text-xs text-accent-cyan p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{dnaResult.error}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'gc' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E1A35]/80 p-6 space-y-4 shadow-lg">
            <label className="text-xs font-bold text-slate-200">Sequence (A, T, C, G, U):</label>
            <input
              data-testid="gc-input"
              value={gcInput}
              onChange={(event) => setGcInput(event.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
              placeholder="ATGC"
              dir="ltr"
            />
            {gcResult.ok ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">GC %</div>
                    <div data-testid="gc-percent" className="text-2xl font-mono font-black text-teal-400">
                      {gcResult.value.gcPercent.toFixed(1)}%
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">GC count</div>
                    <div className="text-2xl font-mono font-black text-purple-400">{gcResult.value.gcCount}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">Length</div>
                    <div className="text-2xl font-mono font-black text-cyan-400">{gcResult.value.length}</div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">AT / U count</div>
                    <div className="text-2xl font-mono font-black text-amber-400">{gcResult.value.atCount}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-200 font-mono" dir="ltr">
                  A:{gcResult.value.counts.A} T:{gcResult.value.counts.T} C:{gcResult.value.counts.C} G:{gcResult.value.counts.G} U:{gcResult.value.counts.U}
                </div>
              </div>
            ) : (
              <div className="glass-card border border-accent-cyan-border text-xs text-accent-cyan p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{gcResult.error}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'punnett' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-800 bg-[#0E1A35]/80 p-6 space-y-4 shadow-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200">Parent 1 genotype:</label>
                <input
                  data-testid="punnett-parent1"
                  value={parent1}
                  onChange={(event) => setParent1(event.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
                  placeholder="Aa"
                  dir="ltr"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-200">Parent 2 genotype:</label>
                <input
                  data-testid="punnett-parent2"
                  value={parent2}
                  onChange={(event) => setParent2(event.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-cyan-400"
                  placeholder="Aa"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={incompleteDominance}
                  onChange={(event) => setIncompleteDominance(event.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                />
                Incomplete dominance
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={dominantLethal}
                  onChange={(event) => setDominantLethal(event.target.checked)}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                />
                Dominant lethal
              </label>
            </div>

            {punnettResult.ok ? (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table data-testid="punnett-matrix" className="w-full border-collapse text-sm" dir="ltr">
                    <tbody>
                      {punnettResult.value.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className="border border-slate-700 p-2 text-center font-mono"
                            >
                              <div className="font-bold text-white">{cell.genotype}</div>
                              <div className="text-[10px] text-slate-300">{cell.phenotype}</div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-slate-200" dir="ltr">
                  {punnettResult.value.ratioSummary}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">Genotype frequencies</div>
                    <div className="text-xs font-mono text-teal-400" dir="ltr">
                      {Object.entries(punnettResult.value.genotypeFrequencies)
                        .map(([genotype, count]) => `${genotype}: ${count}`)
                        .join(', ')}
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-1">
                    <div className="text-[11px] font-bold text-slate-200">Phenotype frequencies</div>
                    <div className="text-xs font-mono text-purple-400" dir="ltr">
                      {Object.entries(punnettResult.value.phenotypeFrequencies)
                        .map(([phenotype, count]) => `${phenotype}: ${count}`)
                        .join(', ')}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="glass-card border border-accent-cyan-border text-xs text-accent-cyan p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{punnettResult.error}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
