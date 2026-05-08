import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import { riskLevelBadge, riskLevelColor, RESOURCE_LABELS } from '../utils/formatters';
import { RESOURCE_TYPES } from '../utils/constants';

const ALGO_FORMULA = `Risk Score = (Infection Rate × 0.4) + (Mortality Rate × 0.3)
             + (Density Normalized × 0.2) + (Hospital Shortage × 0.1)

Where:
  • Hospital Shortage  = max(0, (required beds − available beds) / required beds)
  • Density Normalized = zone density / max density across all zones`;

export default function Allocate() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(null);
  const [showSteps, setShowSteps] = useState(false);

  const runAllocation = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/allocations');
      setResult(data);
      setShowSteps(false);
      toast.success('Allocation complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Allocation failed');
    } finally {
      setLoading(false);
    }
  };

  const totalRequested = result
    ? RESOURCE_TYPES.reduce((acc, t) => {
        acc[t] = result.zones.reduce((s, z) => s + (z.requested?.[t] || 0), 0);
        return acc;
      }, {})
    : {};

  return (
    <PageLayout title="Greedy Allocation Engine" subtitle="Run the algorithm to distribute resources to highest-risk zones">
      {/* Algorithm info card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 mb-6 border-l-4 border-primary-600"
      >
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1">
            <h3 className="font-semibold text-slate-200 mb-2">How the Algorithm Works</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              The Greedy Algorithm calculates a weighted risk score for each zone and sorts them in
              descending order — this is O(n log n). It then iterates through the sorted list,
              greedily allocating as many resources as available stock permits for each zone.
              High-risk zones get served first, ensuring critical areas are never starved due to
              lower-priority zones consuming stock.
            </p>
            <div className="flex items-center gap-3 mt-3">
              <span className="text-xs font-mono bg-surface-700 text-green-400 px-2.5 py-1 rounded">O(n log n)</span>
              <span className="text-xs text-slate-500">Time Complexity (sort step)</span>
            </div>
          </div>
          <div className="lg:w-96">
            <p className="text-xs text-slate-500 font-medium mb-2 uppercase tracking-wider">Formula</p>
            <pre className="text-xs text-primary-300 bg-surface-900 rounded-lg p-4 leading-relaxed overflow-x-auto">{ALGO_FORMULA}</pre>
          </div>
        </div>
      </motion.div>

      {/* Run button */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={runAllocation}
          disabled={loading}
          className="btn-primary px-8 py-3 text-base flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Running...
            </>
          ) : (
            '⚙️ Run Allocation'
          )}
        </button>
        {result && (
          <span className="text-sm text-green-400">
            ✓ Processed {result.zones?.length} zones
          </span>
        )}
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Summary totals */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
              {RESOURCE_TYPES.map((type) => (
                <div key={type} className="card p-4 text-center">
                  <p className="text-xs text-slate-500 mb-1">{RESOURCE_LABELS[type]}</p>
                  <p className="text-xl font-bold text-slate-100">{(result.totalAllocated?.[type] || 0).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    of {(totalRequested[type] || 0).toLocaleString('en-IN')} req.
                  </p>
                  <div className="mt-2 h-1 bg-surface-700 rounded-full">
                    <div
                      className="h-full bg-primary-600 rounded-full"
                      style={{
                        width: totalRequested[type]
                          ? `${Math.min(100, (result.totalAllocated?.[type] / totalRequested[type]) * 100).toFixed(0)}%`
                          : '0%',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Results table */}
            <div className="card mb-6">
              <div className="p-5 border-b border-surface-700">
                <h3 className="font-semibold text-slate-200">Allocation Results</h3>
                <p className="text-xs text-slate-500 mt-0.5">Zones sorted by risk score (highest → lowest)</p>
              </div>
              <div className="table-wrapper rounded-none rounded-b-xl">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Zone</th>
                      <th>Risk Score</th>
                      <th>Risk Level</th>
                      <th>Vaccines</th>
                      <th>O₂ Cylinders</th>
                      <th>Ambulances</th>
                      <th>Beds</th>
                      <th>Kits</th>
                      <th>Shortfall</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.zones?.map((z, i) => {
                      const hasShortfall = RESOURCE_TYPES.some((t) => (z.shortfall?.[t] || 0) > 0);
                      const totalShortfall = RESOURCE_TYPES.reduce((s, t) => s + (z.shortfall?.[t] || 0), 0);
                      return (
                        <tr key={i}>
                          <td className="text-slate-500 text-xs">{i + 1}</td>
                          <td className="font-medium text-slate-200">{z.zoneName}</td>
                          <td className="font-mono text-sm">{z.riskScore?.toFixed(4)}</td>
                          <td><span className={riskLevelBadge(z.riskLevel)}>{z.riskLevel}</span></td>
                          <td>
                            <div className="text-xs">
                              <span className="text-green-400">{(z.allocated?.vaccines || 0).toLocaleString()}</span>
                              <span className="text-slate-600"> / {(z.requested?.vaccines || 0).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="text-xs">
                              <span className="text-green-400">{(z.allocated?.oxygenCylinders || 0).toLocaleString()}</span>
                              <span className="text-slate-600"> / {(z.requested?.oxygenCylinders || 0).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="text-xs">
                              <span className="text-green-400">{z.allocated?.ambulances || 0}</span>
                              <span className="text-slate-600"> / {z.requested?.ambulances || 0}</span>
                            </div>
                          </td>
                          <td>
                            <div className="text-xs">
                              <span className="text-green-400">{(z.allocated?.hospitalBeds || 0).toLocaleString()}</span>
                              <span className="text-slate-600"> / {(z.requested?.hospitalBeds || 0).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            <div className="text-xs">
                              <span className="text-green-400">{(z.allocated?.medicalKits || 0).toLocaleString()}</span>
                              <span className="text-slate-600"> / {(z.requested?.medicalKits || 0).toLocaleString()}</span>
                            </div>
                          </td>
                          <td>
                            {hasShortfall ? (
                              <span className="text-xs text-red-400">−{totalShortfall.toLocaleString()}</span>
                            ) : (
                              <span className="text-xs text-green-400">✓ Full</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Step-by-step breakdown */}
            <div className="card">
              <div
                className="p-5 border-b border-surface-700 flex items-center justify-between cursor-pointer"
                onClick={() => setShowSteps(!showSteps)}
              >
                <div>
                  <h3 className="font-semibold text-slate-200">Step-by-Step Breakdown</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Per-zone allocation trace with remaining stock</p>
                </div>
                <span className="text-slate-400 text-sm">{showSteps ? '▲ Hide' : '▼ Show'}</span>
              </div>

              <AnimatePresence>
                {showSteps && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="p-5 space-y-3">
                      {result.steps?.map((step) => (
                        <motion.div
                          key={step.step}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: step.step * 0.04 }}
                          className={`rounded-lg border p-4 cursor-pointer transition-colors ${
                            activeStep === step.step
                              ? 'border-primary-600 bg-primary-900/20'
                              : 'border-surface-700 hover:border-surface-600'
                          }`}
                          onClick={() => setActiveStep(activeStep === step.step ? null : step.step)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="w-7 h-7 rounded-full bg-surface-700 flex items-center justify-center text-xs font-mono text-slate-400">
                                {step.step}
                              </span>
                              <div>
                                <span className="font-medium text-slate-200 text-sm">{step.zoneName}</span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs text-slate-500">Risk: {step.riskScore?.toFixed(4)}</span>
                                  <span className={`text-xs ${riskLevelColor(step.riskLevel)}`}>• {step.riskLevel}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {activeStep === step.step && (
                            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {RESOURCE_TYPES.map((type) => (
                                <div key={type} className="bg-surface-900 rounded-lg p-3">
                                  <p className="text-xs text-slate-500 mb-1">{RESOURCE_LABELS[type]}</p>
                                  <p className="text-sm font-semibold text-green-400">
                                    Allocated: {(step.allocated?.[type] || 0).toLocaleString()}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    Remaining: {(step.remainingStock?.[type] || 0).toLocaleString()}
                                  </p>
                                </div>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageLayout>
  );
}
