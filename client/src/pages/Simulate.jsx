import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import { riskLevelBadge, RESOURCE_LABELS } from '../utils/formatters';
import { RESOURCE_TYPES } from '../utils/constants';

export default function Simulate() {
  const [params, setParams] = useState({ infectionMultiplier: 1, bedReduction: 0, newOutbreak: false });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [autoRan, setAutoRan] = useState(false);

  const runSimulation = async (p = params) => {
    setLoading(true);
    try {
      const { data } = await api.post('/simulate', p);
      setResult(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Simulation failed');
    } finally {
      setLoading(false);
    }
  };

  // Run baseline on mount
  useEffect(() => {
    if (!autoRan) {
      setAutoRan(true);
      runSimulation({ infectionMultiplier: 1, bedReduction: 0, newOutbreak: false });
    }
  }, []);

  const setParam = (key, val) => setParams((p) => ({ ...p, [key]: val }));

  const baselineZones = result?.baseline?.results || [];
  const simulatedZones = result?.simulated?.results || [];

  // Build comparison rows
  const compRows = baselineZones.map((bz) => {
    const sz = simulatedZones.find((z) => z.zoneName === bz.zoneName) || bz;
    const totalAllocBase = RESOURCE_TYPES.reduce((s, t) => s + (bz.allocated?.[t] || 0), 0);
    const totalAllocSim = RESOURCE_TYPES.reduce((s, t) => s + (sz.allocated?.[t] || 0), 0);
    return { name: bz.zoneName, baseScore: bz.riskScore, simScore: sz.riskScore, baseLevel: bz.riskLevel, simLevel: sz.riskLevel, baseAlloc: totalAllocBase, simAlloc: totalAllocSim, diff: totalAllocSim - totalAllocBase };
  });

  // Add outbreak zone if present
  const outbreakRow = simulatedZones.find((z) => z.zoneName.includes('Outbreak'));
  if (outbreakRow && params.newOutbreak) {
    const totalAllocSim = RESOURCE_TYPES.reduce((s, t) => s + (outbreakRow.allocated?.[t] || 0), 0);
    compRows.push({ name: outbreakRow.zoneName, baseScore: 0, simScore: outbreakRow.riskScore, baseLevel: '—', simLevel: outbreakRow.riskLevel, baseAlloc: 0, simAlloc: totalAllocSim, diff: totalAllocSim, isNew: true });
  }

  return (
    <PageLayout title="Simulation Mode" subtitle="Adjust parameters and see how allocations shift under different scenarios">
      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-6"
      >
        <h3 className="font-semibold text-slate-200 mb-5">Simulation Parameters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Infection multiplier */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="label mb-0">Infection Rate Multiplier</label>
              <span className="text-sm font-mono text-primary-400">{params.infectionMultiplier.toFixed(1)}×</span>
            </div>
            <input
              type="range" min="0.5" max="3" step="0.1"
              value={params.infectionMultiplier}
              onChange={(e) => setParam('infectionMultiplier', parseFloat(e.target.value))}
              className="w-full accent-primary-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>0.5× (mild)</span>
              <span>3× (severe)</span>
            </div>
          </div>

          {/* Bed reduction */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="label mb-0">Hospital Bed Reduction</label>
              <span className="text-sm font-mono text-orange-400">{params.bedReduction}%</span>
            </div>
            <input
              type="range" min="0" max="80" step="5"
              value={params.bedReduction}
              onChange={(e) => setParam('bedReduction', parseFloat(e.target.value))}
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>0% (normal)</span>
              <span>80% (critical shortage)</span>
            </div>
          </div>

          {/* New outbreak toggle */}
          <div>
            <label className="label mb-3">New Outbreak Zone</label>
            <button
              onClick={() => setParam('newOutbreak', !params.newOutbreak)}
              className={`w-full py-3 rounded-lg border text-sm font-medium transition-all ${
                params.newOutbreak
                  ? 'bg-red-900/40 border-red-700 text-red-400'
                  : 'bg-surface-700 border-surface-600 text-slate-400 hover:text-slate-200'
              }`}
            >
              {params.newOutbreak ? '🔴 Active — Emergency Outbreak Zone Added' : '⚫ Off — No New Outbreak'}
            </button>
            <p className="text-xs text-slate-500 mt-1">Adds a pre-defined critical zone to the simulation</p>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button onClick={() => runSimulation()} disabled={loading} className="btn-primary px-8 py-2.5 flex items-center gap-2">
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Recalculating...
              </>
            ) : '🔁 Recalculate'}
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {result && !loading && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            {/* Summary diff */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              {RESOURCE_TYPES.slice(0, 4).map((type) => {
                const baseTotal = baselineZones.reduce((s, z) => s + (z.allocated?.[type] || 0), 0);
                const simTotal = simulatedZones.reduce((s, z) => s + (z.allocated?.[type] || 0), 0);
                const diff = simTotal - baseTotal;
                return (
                  <div key={type} className="card p-4">
                    <p className="text-xs text-slate-500 mb-1">{RESOURCE_LABELS[type]}</p>
                    <div className="flex items-end gap-2">
                      <span className="text-xl font-bold text-slate-100">{simTotal.toLocaleString('en-IN')}</span>
                      {diff !== 0 && (
                        <span className={`text-xs font-medium mb-0.5 ${diff > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          {diff > 0 ? '+' : ''}{diff.toLocaleString()}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">Baseline: {baseTotal.toLocaleString('en-IN')}</p>
                  </div>
                );
              })}
            </div>

            {/* Before / After comparison table */}
            <div className="card">
              <div className="p-5 border-b border-surface-700">
                <h3 className="font-semibold text-slate-200">Before vs After Comparison</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Baseline (1×, 0% reduction) ← → Simulated ({params.infectionMultiplier.toFixed(1)}×, {params.bedReduction}% beds)
                </p>
              </div>
              <div className="table-wrapper rounded-none rounded-b-xl">
                <table>
                  <thead>
                    <tr>
                      <th>Zone</th>
                      <th>Base Risk</th>
                      <th>Sim Risk</th>
                      <th>Risk Δ</th>
                      <th>Base Level</th>
                      <th>Sim Level</th>
                      <th>Base Alloc</th>
                      <th>Sim Alloc</th>
                      <th>Δ Units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compRows
                      .sort((a, b) => b.simScore - a.simScore)
                      .map((row, i) => {
                        const scoreDiff = row.simScore - row.baseScore;
                        return (
                          <tr key={i} className={row.isNew ? 'bg-red-900/10' : ''}>
                            <td className="font-medium text-slate-200 text-xs">
                              {row.isNew && <span className="badge-critical mr-1">NEW</span>}
                              {row.name}
                            </td>
                            <td className="font-mono text-xs">{row.baseScore.toFixed(4)}</td>
                            <td className="font-mono text-xs">{row.simScore.toFixed(4)}</td>
                            <td>
                              {scoreDiff !== 0 ? (
                                <span className={`text-xs font-mono ${scoreDiff > 0 ? 'text-red-400' : 'text-green-400'}`}>
                                  {scoreDiff > 0 ? '+' : ''}{scoreDiff.toFixed(4)}
                                </span>
                              ) : <span className="text-slate-600 text-xs">—</span>}
                            </td>
                            <td>
                              {row.baseLevel === '—' ? <span className="text-slate-600 text-xs">—</span> : <span className={riskLevelBadge(row.baseLevel)}>{row.baseLevel}</span>}
                            </td>
                            <td><span className={riskLevelBadge(row.simLevel)}>{row.simLevel}</span></td>
                            <td className="text-xs">{row.baseAlloc.toLocaleString('en-IN')}</td>
                            <td className="text-xs">{row.simAlloc.toLocaleString('en-IN')}</td>
                            <td>
                              {row.diff !== 0 ? (
                                <span className={`text-xs font-medium ${row.diff > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {row.diff > 0 ? '+' : ''}{row.diff.toLocaleString()}
                                </span>
                              ) : <span className="text-slate-600 text-xs">—</span>}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </PageLayout>
  );
}
