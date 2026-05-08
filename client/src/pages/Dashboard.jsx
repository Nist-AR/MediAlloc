import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import { formatDate, riskScoreColor, RESOURCE_LABELS, RESOURCE_ICONS } from '../utils/formatters';
import { CHART_COLORS } from '../utils/constants';

const CUSTOM_TOOLTIP_STYLE = {
  contentStyle: { background: '#1e293b', border: '1px solid #334155', borderRadius: 8 },
  labelStyle: { color: '#94a3b8' },
  itemStyle: { color: '#f1f5f9' },
};

export default function Dashboard() {
  const [zones, setZones] = useState([]);
  const [resources, setResources] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [z, r, a] = await Promise.all([
          api.get('/zones'),
          api.get('/resources'),
          api.get('/allocations?limit=5'),
        ]);
        setZones(z.data);
        setResources(r.data);
        setAllocations(a.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const highRiskCount = zones.filter((z) => z.emergencyLevel === 'Critical' || z.emergencyLevel === 'High').length;
  const totalResourcesAvail = resources.reduce((s, r) => s + r.totalAvailable, 0);
  const totalAllocated = resources.reduce((s, r) => s + r.allocated, 0);
  const totalRemaining = resources.reduce((s, r) => s + r.remaining, 0);

  const latestAllocation = allocations[0];

  // Bar chart: risk score per zone from latest allocation
  const barData = latestAllocation
    ? (latestAllocation.zones?.slice(0, 10).map((z) => ({
        name: (z.zoneName?.length ?? 0) > 14 ? z.zoneName.slice(0, 14) + '…' : z.zoneName,
        score: z.riskScore,
        fill: riskScoreColor(z.riskScore),
      })) ?? zones.slice(0, 10).map((z) => ({
        name: (z.name?.length ?? 0) > 14 ? z.name.slice(0, 14) + '…' : z.name,
        score: 0,
        fill: '#475569',
      })))
    : zones.slice(0, 10).map((z) => ({
        name: (z.name?.length ?? 0) > 14 ? z.name.slice(0, 14) + '…' : z.name,
        score: 0,
        fill: '#475569',
      }));

  // Pie chart: resource allocation by type
  const pieData = resources
    .filter((r) => r.allocated > 0)
    .map((r, i) => ({
      name: RESOURCE_LABELS[r.type] || r.type,
      value: r.allocated,
      fill: CHART_COLORS[i % CHART_COLORS.length],
    }));

  const emptyPie = pieData.length === 0 ? [{ name: 'No allocations yet', value: 1, fill: '#334155' }] : pieData;

  // Line chart: efficiency per zone from latest allocation
  const lineData = latestAllocation
    ? (latestAllocation.zones?.slice(0, 10).map((z) => {
        const reqTotal = Object.values(z.requested || {}).reduce((a, b) => a + b, 0);
        const allocTotal = Object.values(z.allocated || {}).reduce((a, b) => a + b, 0);
        return {
          name: (z.zoneName?.length ?? 0) > 14 ? z.zoneName.slice(0, 14) + '…' : z.zoneName,
          efficiency: reqTotal > 0 ? parseFloat(((allocTotal / reqTotal) * 100).toFixed(1)) : 0,
        };
      }) ?? [])
    : [];

  if (loading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-64">
          <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Dashboard" subtitle="Healthcare resource allocation overview">
      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard title="Total Zones" value={zones.length} icon="📍" color="blue" delay={0} />
        <StatCard title="High-Risk Zones" value={highRiskCount} icon="🚨" color="red" delay={0.05} />
        <StatCard title="Total Resources" value={totalResourcesAvail} icon="📦" color="purple" delay={0.1} />
        <StatCard title="Allocated" value={totalAllocated} icon="✅" color="green" delay={0.15} />
        <StatCard title="Remaining" value={totalRemaining} icon="🔵" color="blue" delay={0.2} />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ChartCard
          title="Risk Scores by Zone"
          subtitle={latestAllocation ? 'From latest allocation run' : 'Run allocation to see scores'}
        >
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData} margin={{ top: 4, right: 8, left: -16, bottom: 40 }}>
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 1]} />
                <Tooltip {...CUSTOM_TOOLTIP_STYLE} formatter={(v) => [v.toFixed(3), 'Risk Score']} />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-slate-500 text-sm">
              No data — run an allocation first
            </div>
          )}
        </ChartCard>

        <ChartCard title="Resource Allocation Breakdown" subtitle="Allocated units by resource type">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={emptyPie}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={pieData.length > 1 ? 3 : 0}
                dataKey="value"
              >
                {emptyPie.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                {...CUSTOM_TOOLTIP_STYLE}
                formatter={(v, n) => [v.toLocaleString('en-IN'), n]}
              />
              <Legend
                wrapperStyle={{ fontSize: 11, color: '#94a3b8' }}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Line chart */}
      {lineData.length > 0 && (
        <ChartCard
          title="Allocation Efficiency per Zone"
          subtitle="% of requested resources that were fulfilled"
          className="mb-6"
        >
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={lineData} margin={{ top: 4, right: 8, left: -16, bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} domain={[0, 100]} unit="%" />
              <Tooltip {...CUSTOM_TOOLTIP_STYLE} formatter={(v) => [`${v}%`, 'Efficiency']} />
              <Line type="monotone" dataKey="efficiency" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      )}

      {/* Recent allocations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="card"
      >
        <div className="p-5 border-b border-surface-700 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Recent Allocation Runs</h3>
            <p className="text-xs text-slate-500 mt-0.5">Last 5 allocation executions</p>
          </div>
          <Link to="/allocate" className="btn-primary text-xs py-1.5 px-3">
            Run Allocation
          </Link>
        </div>
        {allocations.length === 0 ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            No allocations yet —{' '}
            <Link to="/allocate" className="text-primary-400 hover:underline">
              run your first allocation
            </Link>
          </div>
        ) : (
          <div className="table-wrapper rounded-none rounded-b-xl">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Zones</th>
                  <th>Vaccines</th>
                  <th>O₂ Cylinders</th>
                  <th>Ambulances</th>
                  <th>Beds</th>
                  <th>Kits</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((a) => (
                  <tr key={a._id}>
                    <td className="text-slate-400 text-xs">{formatDate(a.timestamp)}</td>
                    <td>{a.zonesCount}</td>
                    <td>{(a.totalAllocated?.vaccines || 0).toLocaleString()}</td>
                    <td>{(a.totalAllocated?.oxygenCylinders || 0).toLocaleString()}</td>
                    <td>{a.totalAllocated?.ambulances || 0}</td>
                    <td>{(a.totalAllocated?.hospitalBeds || 0).toLocaleString()}</td>
                    <td>{(a.totalAllocated?.medicalKits || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </PageLayout>
  );
}
