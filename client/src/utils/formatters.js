export const formatNumber = (n) =>
  n !== undefined && n !== null ? Number(n).toLocaleString('en-IN') : '—';

export const formatPercent = (n) =>
  n !== undefined && n !== null ? `${Number(n).toFixed(1)}%` : '—';

export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export const riskLevelColor = (level) => {
  switch (level) {
    case 'Critical': return 'text-red-400';
    case 'High': return 'text-orange-400';
    case 'Medium': return 'text-yellow-400';
    case 'Low': return 'text-green-400';
    default: return 'text-slate-400';
  }
};

export const riskLevelBadge = (level) => {
  switch (level) {
    case 'Critical': return 'badge-critical';
    case 'High': return 'badge-high';
    case 'Medium': return 'badge-medium';
    case 'Low': return 'badge-low';
    default: return 'badge-low';
  }
};

export const riskScoreColor = (score) => {
  if (score > 0.7) return '#ef4444';
  if (score > 0.4) return '#f97316';
  if (score > 0.2) return '#eab308';
  return '#22c55e';
};

export const RESOURCE_LABELS = {
  vaccines: 'Vaccines',
  oxygenCylinders: 'Oxygen Cylinders',
  ambulances: 'Ambulances',
  hospitalBeds: 'Hospital Beds',
  medicalKits: 'Medical Kits',
};

export const RESOURCE_ICONS = {
  vaccines: '💉',
  oxygenCylinders: '🫁',
  ambulances: '🚑',
  hospitalBeds: '🛏️',
  medicalKits: '🧰',
};
