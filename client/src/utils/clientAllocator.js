const RESOURCE_TYPES = ['vaccines', 'oxygenCylinders', 'ambulances', 'hospitalBeds', 'medicalKits'];

function calculateRiskScore(zone, maxDensity) {
  const infectionRate = zone.infectionRate / 100;
  const mortalityRate = zone.mortalityRate / 100;
  const densityNorm = maxDensity > 0 ? zone.populationDensity / maxDensity : 0;

  const reqBeds = zone.requiredResources?.hospitalBeds || 0;
  const availBeds = zone.hospitalBeds || 0;
  const hospitalShortage = reqBeds > 0 ? Math.max(0, (reqBeds - availBeds) / reqBeds) : 0;

  return parseFloat(
    (infectionRate * 0.4 + mortalityRate * 0.3 + densityNorm * 0.2 + hospitalShortage * 0.1).toFixed(4)
  );
}

function getRiskLevel(score) {
  if (score > 0.55) return 'Critical';
  if (score > 0.35) return 'High';
  if (score > 0.18) return 'Medium';
  return 'Low';
}

export function greedyAllocateClient(zones, resourceStock) {
  const maxDensity = Math.max(...zones.map((z) => z.populationDensity || 0), 1);

  const zonesWithScores = zones
    .map((zone) => ({ ...zone, riskScore: calculateRiskScore(zone, maxDensity) }))
    .sort((a, b) => b.riskScore - a.riskScore);

  const stock = { ...resourceStock };
  const results = [];

  zonesWithScores.forEach((zone) => {
    const requested = zone.requiredResources || {};
    const allocated = {};
    const shortfall = {};

    RESOURCE_TYPES.forEach((type) => {
      const req = requested[type] || 0;
      const give = Math.min(req, stock[type] || 0);
      allocated[type] = give;
      shortfall[type] = req - give;
      stock[type] = (stock[type] || 0) - give;
    });

    results.push({
      zoneId: zone._id,
      zoneName: zone.name,
      riskScore: zone.riskScore,
      riskLevel: getRiskLevel(zone.riskScore),
      requested: Object.fromEntries(RESOURCE_TYPES.map((t) => [t, requested[t] || 0])),
      allocated,
      shortfall,
    });
  });

  return { results };
}
