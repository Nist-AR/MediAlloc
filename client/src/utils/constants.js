export const EMERGENCY_LEVELS = ['Low', 'Medium', 'High', 'Critical'];

export const RESOURCE_TYPES = ['vaccines', 'oxygenCylinders', 'ambulances', 'hospitalBeds', 'medicalKits'];

export const CHART_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export const RISK_CHART_COLORS = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#eab308',
  Low: '#22c55e',
};

export const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/zones', label: 'Zones' },
  { path: '/resources', label: 'Resources' },
  { path: '/allocate', label: 'Allocate' },
  { path: '/heatmap', label: 'Heatmap' },
  { path: '/simulate', label: 'Simulate' },
];
