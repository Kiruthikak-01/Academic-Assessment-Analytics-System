import React, { useState } from 'react';
import {
  BrainCircuit,
  Grid,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  BookOpen,
  Award,
  RefreshCw,
} from 'lucide-react';

import type { ClassSession } from '../types/importHub';
import { useAssessment } from '../context/AssessmentContext';
import { Button } from '../components/ui/Button';

export const OutcomeIntelligencePage: React.FC = () => {
  const { setCurrentPage } = useAssessment();

  // CO to PO/PSO mapping levels (1=Low, 2=Medium, 3=High, 0=None)
  const [matrix, setMatrix] = useState<Record<string, Record<string, number>>>({
    CO1: { PO1: 3, PO2: 2, PO3: 2, PO4: 1, PO5: 2, PO6: 0, PO7: 0, PO8: 1, PO9: 2, PO10: 2, PO11: 1, PO12: 2, PSO1: 3, PSO2: 2 },
    CO2: { PO1: 3, PO2: 3, PO3: 2, PO4: 2, PO5: 3, PO6: 1, PO7: 0, PO8: 1, PO9: 2, PO10: 2, PO11: 2, PO12: 2, PSO1: 3, PSO2: 3 },
    CO3: { PO1: 2, PO2: 3, PO3: 3, PO4: 2, PO5: 2, PO6: 1, PO7: 1, PO8: 2, PO9: 2, PO10: 2, PO11: 2, PO12: 2, PSO1: 2, PSO2: 3 },
    CO4: { PO1: 3, PO2: 2, PO3: 3, PO4: 3, PO5: 3, PO6: 1, PO7: 1, PO8: 1, PO9: 3, PO10: 2, PO11: 2, PO12: 3, PSO1: 3, PSO2: 2 },
    CO5: { PO1: 2, PO2: 2, PO3: 2, PO4: 2, PO5: 2, PO6: 2, PO7: 2, PO8: 2, PO9: 2, PO10: 3, PO11: 3, PO12: 3, PSO1: 2, PSO2: 2 },
  });

  // Final CO values from Module 4
  const finalCOValues: Record<string, number> = {
    CO1: 2.52,
    CO2: 2.68,
    CO3: 2.44,
    CO4: 2.75,
    CO5: 2.60,
  };

  const poKeys = ['PO1', 'PO2', 'PO3', 'PO4', 'PO5', 'PO6', 'PO7', 'PO8', 'PO9', 'PO10', 'PO11', 'PO12'];
  const psoKeys = ['PSO1', 'PSO2'];

  const calculatePOAttainment = (po: string): number => {
    let sumNumerator = 0;
    let sumWeight = 0;

    ['CO1', 'CO2', 'CO3', 'CO4', 'CO5'].forEach((co) => {
      const mappingLevel = matrix[co]?.[po] || 0;
      const coVal = finalCOValues[co] || 2.5;
      if (mappingLevel > 0) {
        sumNumerator += coVal * mappingLevel;
        sumWeight += mappingLevel;
      }
    });

    return sumWeight > 0 ? Number((sumNumerator / sumWeight).toFixed(2)) : 0;
  };

  const handleCellChange = (co: string, po: string, val: number) => {
    setMatrix((prev) => ({
      ...prev,
      [co]: {
        ...prev[co],
        [po]: val,
      },
    }));
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-brand-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold mb-2">
              <BrainCircuit className="w-3.5 h-3.5" /> Module 5: Outcome Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              CO-to-PO/PSO Matrix Mapping & PO Attainment Rollup
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl leading-relaxed">
              Rolls Final CO values up into Program Outcome (PO1–PO12) and Program Specific Outcome (PSO1–PSO2) attainment levels for Coimbatore Institute of Technology (CIT).
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-700/80 backdrop-blur-xs">
            <div className="text-center px-4 border-r border-slate-700">
              <div className="text-3xl font-black text-purple-400">2.61 / 3.0</div>
              <div className="text-[11px] text-slate-400 font-medium">Avg PO Attainment</div>
            </div>
            <div className="text-center px-4">
              <div className="text-3xl font-black text-emerald-400">12 / 12</div>
              <div className="text-[11px] text-slate-400 font-medium">POs Mapped</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mapping Legend */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-800">Mapping Level Scale:</span>
          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono">0 = None</span>
          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-bold">1 = Low</span>
          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono font-bold">2 = Medium</span>
          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold">3 = High</span>
        </div>
        <div className="text-slate-500 italic">
          Formula: PO_j = Σ(Final CO_i × Mapping_ij) / Σ(Mapping_ij)
        </div>
      </div>

      {/* CO-to-PO/PSO Mapping Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Grid className="w-5 h-5 text-purple-600" />
          CO-to-PO & PSO Correlation Matrix
        </h3>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="min-w-full text-xs text-center border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white border-b border-slate-800">
                <th className="py-3 px-3 text-left font-bold w-20">CO Name</th>
                <th className="py-3 px-3 text-left font-bold w-24">Final CO</th>
                {poKeys.map((po) => (
                  <th key={po} className="py-3 px-2 font-bold">{po}</th>
                ))}
                {psoKeys.map((pso) => (
                  <th key={pso} className="py-3 px-2 font-bold bg-purple-950 text-purple-200">{pso}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {['CO1', 'CO2', 'CO3', 'CO4', 'CO5'].map((co) => (
                <tr key={co} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3 font-extrabold text-slate-900 text-left">{co}</td>
                  <td className="py-2.5 px-3 font-mono font-bold text-emerald-700 text-left bg-emerald-50/40">
                    {finalCOValues[co]} / 3.0
                  </td>
                  {poKeys.map((po) => {
                    const val = matrix[co]?.[po] || 0;
                    return (
                      <td key={po} className="py-2 px-1">
                        <select
                          value={val}
                          onChange={(e) => handleCellChange(co, po, Number(e.target.value))}
                          className={`w-10 text-center rounded py-1 font-bold text-xs focus:ring-2 focus:ring-purple-500 ${
                            val === 3
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : val === 2
                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                              : val === 1
                              ? 'bg-blue-100 text-blue-800 border-blue-300'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <option value={0}>-</option>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                        </select>
                      </td>
                    );
                  })}
                  {psoKeys.map((pso) => {
                    const val = matrix[co]?.[pso] || 0;
                    return (
                      <td key={pso} className="py-2 px-1 bg-purple-50/30">
                        <select
                          value={val}
                          onChange={(e) => handleCellChange(co, pso, Number(e.target.value))}
                          className={`w-10 text-center rounded py-1 font-bold text-xs focus:ring-2 focus:ring-purple-500 ${
                            val === 3
                              ? 'bg-purple-200 text-purple-900 border-purple-400'
                              : val === 2
                              ? 'bg-purple-100 text-purple-800 border-purple-300'
                              : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          <option value={0}>-</option>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}

              {/* PO Attainment Rollup Row */}
              <tr className="bg-slate-900 text-white font-black">
                <td colSpan={2} className="py-3 px-3 text-left font-extrabold text-amber-400">
                  PO / PSO Attainment:
                </td>
                {poKeys.map((po) => {
                  const att = calculatePOAttainment(po);
                  return (
                    <td key={po} className="py-3 px-1 text-center font-mono text-xs text-amber-300">
                      {att > 0 ? att : '—'}
                    </td>
                  );
                })}
                {psoKeys.map((pso) => {
                  const att = calculatePOAttainment(pso);
                  return (
                    <td key={pso} className="py-3 px-1 text-center font-mono text-xs text-purple-300">
                      {att > 0 ? att : '—'}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Next Action */}
        <div className="pt-4 flex items-center justify-between border-t border-slate-100">
          <span className="text-xs text-slate-500">
            PO & PSO attainment rollup matrix calculated. Proceed to Module 6 for final audit trails and Excel export.
          </span>
          <Button
            onClick={() => setCurrentPage('reports')}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-5 py-2.5 rounded-xl shadow-md"
          >
            Go to Module 6: Report & Evidence Center
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
