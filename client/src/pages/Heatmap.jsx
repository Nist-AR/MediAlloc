import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import PageLayout from '../components/PageLayout';
import { riskLevelBadge, riskScoreColor, RESOURCE_LABELS } from '../utils/formatters';
import { RESOURCE_TYPES } from '../utils/constants';
import { greedyAllocateClient } from '../utils/clientAllocator';

export default function Heatmap() {
  const [zones, setZones] = useState([]);
  const [enriched, setEnriched] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [zRes, rRes] = await Promise.all([api.get('/zones'), api.get('/resources')]);
        const zoneList = zRes.data;
        const resources = rRes.data;
        setZones(zoneList);

        const stock = {};
        resources.forEach((r) => { stock[r.type] = r.totalAvailable; });

        const { results } = greedyAllocateClient(zoneList, stock);

        const enrichedZones = zoneList.map((z) => {
          const alloc = results.find((r) => r.zoneId?.toString() === z._id?.toString());
          return { ...z, riskScore: alloc?.riskScore || 0, riskLevel: alloc?.riskLevel || 'Low', allocated: alloc?.allocated || {} };
        });

        setEnriched(enrichedZones);
      } catch {
        toast.error('Failed to load map data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getRadius = (score) => 8 + score * 24;

  const legend = [
    { color: '#ef4444', label: 'Critical (> 0.7)' },
    { color: '#f97316', label: 'High (0.4 – 0.7)' },
    { color: '#eab308', label: 'Medium (0.2 – 0.4)' },
    { color: '#22c55e', label: 'Low (< 0.2)' },
  ];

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
    <PageLayout title="Risk Heatmap" subtitle="Geographic risk visualization of all healthcare zones">
      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap gap-4 mb-4"
      >
        {legend.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-xs text-slate-400">{item.label}</span>
          </div>
        ))}
        <div className="ml-auto text-xs text-slate-500">{zones.length} zones plotted</div>
      </motion.div>

      {/* Map */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl overflow-hidden border border-surface-700"
        style={{ height: '540px' }}
      >
        <MapContainer
          center={[20.5937, 78.9629]}
          zoom={5}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          {enriched
            .filter((z) => z.location?.lat && z.location?.lng)
            .map((z) => (
              <CircleMarker
                key={z._id}
                center={[z.location.lat, z.location.lng]}
                radius={getRadius(z.riskScore)}
                fillColor={riskScoreColor(z.riskScore)}
                color={riskScoreColor(z.riskScore)}
                weight={2}
                opacity={0.9}
                fillOpacity={0.35}
              >
                <Popup maxWidth={280}>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-100 text-sm">{z.name}</strong>
                      <span className={riskLevelBadge(z.riskLevel)}>{z.riskLevel}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-xs text-slate-400">
                      <span>Risk Score</span>
                      <span className="text-right font-mono text-slate-200">{z.riskScore.toFixed(4)}</span>
                      <span>Population</span>
                      <span className="text-right text-slate-200">{z.population?.toLocaleString('en-IN')}</span>
                      <span>Infection Rate</span>
                      <span className="text-right text-slate-200">{z.infectionRate}%</span>
                      <span>Mortality Rate</span>
                      <span className="text-right text-slate-200">{z.mortalityRate}%</span>
                    </div>
                    {Object.values(z.allocated).some((v) => v > 0) && (
                      <div className="pt-1 border-t border-slate-700">
                        <p className="text-xs text-slate-500 mb-1">Allocated</p>
                        {RESOURCE_TYPES.filter((t) => z.allocated[t] > 0).map((t) => (
                          <div key={t} className="flex justify-between text-xs">
                            <span className="text-slate-400">{RESOURCE_LABELS[t]}</span>
                            <span className="text-green-400">{z.allocated[t].toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            ))}
        </MapContainer>
      </motion.div>

      <p className="text-xs text-slate-600 mt-2 text-center">
        Click any circle to see zone details and resource allocation summary. Circle size reflects risk score magnitude.
      </p>
    </PageLayout>
  );
}
