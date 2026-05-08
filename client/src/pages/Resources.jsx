import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import StatCard from '../components/StatCard';
import { RESOURCE_LABELS, RESOURCE_ICONS } from '../utils/formatters';

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState({});
  const [saving, setSaving] = useState(null);

  const fetchResources = async () => {
    try {
      const { data } = await api.get('/resources');
      setResources(data);
      const initEditing = {};
      data.forEach((r) => { initEditing[r._id] = r.totalAvailable; });
      setEditing(initEditing);
    } catch {
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchResources(); }, []);

  const handleSave = async (id) => {
    const val = parseInt(editing[id]);
    if (isNaN(val) || val < 0) { toast.error('Enter a valid number'); return; }
    setSaving(id);
    try {
      const { data } = await api.put(`/resources/${id}`, { totalAvailable: val });
      setResources((prev) => prev.map((r) => r._id === id ? data : r));
      toast.success('Resource updated');
    } catch {
      toast.error('Failed to update resource');
    } finally {
      setSaving(null);
    }
  };

  const totalAvail = resources.reduce((s, r) => s + r.totalAvailable, 0);
  const totalAlloc = resources.reduce((s, r) => s + r.allocated, 0);
  const totalRem = resources.reduce((s, r) => s + r.remaining, 0);

  if (loading) {
    return (
      <PageLayout>
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Resource Inventory" subtitle="Manage available medical resources and track allocations">
      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <StatCard title="Total Available" value={totalAvail} icon="📦" color="blue" delay={0} />
        <StatCard title="Total Allocated" value={totalAlloc} icon="✅" color="green" delay={0.05} />
        <StatCard title="Total Remaining" value={totalRem} icon="🔵" color="purple" delay={0.1} />
      </div>

      {/* Resource cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {resources.map((r, i) => {
          const allocPct = r.totalAvailable > 0 ? (r.allocated / r.totalAvailable) * 100 : 0;
          return (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="card p-5"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{RESOURCE_ICONS[r.type]}</span>
                <div>
                  <h3 className="font-semibold text-slate-200">{RESOURCE_LABELS[r.type] || r.type}</h3>
                  <p className="text-xs text-slate-500">{r.type}</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>Allocated</span>
                  <span>{allocPct.toFixed(1)}%</span>
                </div>
                <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(allocPct, 100)}%` }}
                  />
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-2 text-center mb-4 bg-surface-900 rounded-lg p-3">
                <div>
                  <p className="text-xs text-slate-500">Total</p>
                  <p className="font-semibold text-slate-200 text-sm">{r.totalAvailable.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Allocated</p>
                  <p className="font-semibold text-green-400 text-sm">{r.allocated.toLocaleString('en-IN')}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Remaining</p>
                  <p className="font-semibold text-blue-400 text-sm">{r.remaining.toLocaleString('en-IN')}</p>
                </div>
              </div>

              {/* Edit */}
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  className="input flex-1 py-1.5 text-sm"
                  value={editing[r._id] ?? r.totalAvailable}
                  onChange={(e) => setEditing((prev) => ({ ...prev, [r._id]: e.target.value }))}
                />
                <button
                  onClick={() => handleSave(r._id)}
                  disabled={saving === r._id}
                  className="btn-primary text-sm py-1.5 px-3 whitespace-nowrap"
                >
                  {saving === r._id ? '...' : 'Update'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </PageLayout>
  );
}
