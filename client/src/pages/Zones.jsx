import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import { riskLevelBadge, RESOURCE_LABELS } from '../utils/formatters';
import { EMERGENCY_LEVELS, RESOURCE_TYPES } from '../utils/constants';

const EMPTY_FORM = {
  name: '', population: '', infectionRate: '', mortalityRate: '',
  populationDensity: '', hospitalBeds: '', emergencyLevel: 'Medium',
  requiredResources: { vaccines: '', oxygenCylinders: '', ambulances: '', hospitalBeds: '', medicalKits: '' },
  location: { lat: '20.5937', lng: '78.9629' },
};

export default function Zones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchZones = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      if (levelFilter) params.emergencyLevel = levelFilter;
      const { data } = await api.get('/zones', { params });
      setZones(data);
    } catch {
      toast.error('Failed to load zones');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchZones(); }, [search, levelFilter]);

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit = (zone) => {
    setForm({
      name: zone.name,
      population: zone.population,
      infectionRate: zone.infectionRate,
      mortalityRate: zone.mortalityRate,
      populationDensity: zone.populationDensity,
      hospitalBeds: zone.hospitalBeds,
      emergencyLevel: zone.emergencyLevel,
      requiredResources: { ...zone.requiredResources },
      location: { lat: zone.location?.lat || '', lng: zone.location?.lng || '' },
    });
    setEditId(zone._id);
    setShowForm(true);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete zone "${name}"?`)) return;
    try {
      await api.delete(`/zones/${id}`);
      toast.success('Zone deleted');
      fetchZones();
    } catch {
      toast.error('Failed to delete zone');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        population: Number(form.population),
        infectionRate: Number(form.infectionRate),
        mortalityRate: Number(form.mortalityRate),
        populationDensity: Number(form.populationDensity),
        hospitalBeds: Number(form.hospitalBeds),
        requiredResources: Object.fromEntries(
          RESOURCE_TYPES.map((t) => [t, Number(form.requiredResources[t]) || 0])
        ),
        location: { lat: Number(form.location.lat), lng: Number(form.location.lng) },
      };
      if (editId) {
        await api.put(`/zones/${editId}`, payload);
        toast.success('Zone updated');
      } else {
        await api.post('/zones', payload);
        toast.success('Zone added');
      }
      setShowForm(false);
      fetchZones();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save zone');
    } finally {
      setSaving(false);
    }
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));
  const setRes = (key, val) => setForm((f) => ({ ...f, requiredResources: { ...f.requiredResources, [key]: val } }));
  const setLoc = (key, val) => setForm((f) => ({ ...f, location: { ...f.location, [key]: val } }));

  return (
    <PageLayout title="Zone Management" subtitle="Add, edit, and manage healthcare zones">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          className="input flex-1"
          placeholder="Search zones..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input sm:w-44"
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value)}
        >
          <option value="">All Levels</option>
          {EMERGENCY_LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <button onClick={openAdd} className="btn-primary whitespace-nowrap">+ Add Zone</button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : zones.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          No zones found. Add your first zone above.
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Zone Name</th>
                <th>Population</th>
                <th>Infection %</th>
                <th>Mortality %</th>
                <th>Density /km²</th>
                <th>Beds</th>
                <th>Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {zones.map((z) => (
                <tr key={z._id}>
                  <td className="font-medium text-slate-200">{z.name}</td>
                  <td>{z.population.toLocaleString('en-IN')}</td>
                  <td>{z.infectionRate}%</td>
                  <td>{z.mortalityRate}%</td>
                  <td>{z.populationDensity.toLocaleString('en-IN')}</td>
                  <td>{z.hospitalBeds}</td>
                  <td><span className={riskLevelBadge(z.emergencyLevel)}>{z.emergencyLevel}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(z)} className="text-xs text-primary-400 hover:text-primary-300">Edit</button>
                      <button onClick={() => handleDelete(z._id, z.name)} className="text-xs text-red-400 hover:text-red-300">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="card w-full max-w-2xl my-8"
            >
              <div className="p-6 border-b border-surface-700 flex items-center justify-between">
                <h2 className="font-semibold text-slate-200">{editId ? 'Edit Zone' : 'Add Zone'}</h2>
                <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-slate-300 text-xl leading-none">×</button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Basic info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="label">Zone Name</label>
                    <input className="input" placeholder="e.g. Downtown Mumbai" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Population</label>
                    <input className="input" type="number" min="0" placeholder="1200000" value={form.population} onChange={(e) => setField('population', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Emergency Level</label>
                    <select className="input" value={form.emergencyLevel} onChange={(e) => setField('emergencyLevel', e.target.value)}>
                      {EMERGENCY_LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Infection Rate (%)</label>
                    <input className="input" type="number" min="0" max="100" step="0.1" placeholder="65" value={form.infectionRate} onChange={(e) => setField('infectionRate', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Mortality Rate (%)</label>
                    <input className="input" type="number" min="0" max="100" step="0.1" placeholder="7.2" value={form.mortalityRate} onChange={(e) => setField('mortalityRate', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Population Density (per km²)</label>
                    <input className="input" type="number" min="0" placeholder="29500" value={form.populationDensity} onChange={(e) => setField('populationDensity', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Hospital Beds Available</label>
                    <input className="input" type="number" min="0" placeholder="380" value={form.hospitalBeds} onChange={(e) => setField('hospitalBeds', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Latitude</label>
                    <input className="input" type="number" step="any" placeholder="20.5937" value={form.location.lat} onChange={(e) => setLoc('lat', e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">Longitude</label>
                    <input className="input" type="number" step="any" placeholder="78.9629" value={form.location.lng} onChange={(e) => setLoc('lng', e.target.value)} required />
                  </div>
                </div>

                {/* Required resources */}
                <div>
                  <p className="label mb-3">Required Resources</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {RESOURCE_TYPES.map((type) => (
                      <div key={type}>
                        <label className="text-xs text-slate-400 mb-1 block">{RESOURCE_LABELS[type]}</label>
                        <input className="input" type="number" min="0" placeholder="0" value={form.requiredResources[type]} onChange={(e) => setRes(type, e.target.value)} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? 'Saving...' : editId ? 'Update Zone' : 'Add Zone'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageLayout>
  );
}
