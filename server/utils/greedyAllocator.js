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

/**
 * Greedy Resource Allocation Algorithm
 *
 * Time Complexity: O(n log n) — dominated by the sort step.
 * Space Complexity: O(n) — for the sorted zone list and results.
 *
 * Steps:
 *   1. Calculate risk score for every zone using a weighted formula.
 *   2. Sort zones descending by risk score — O(n log n).
 *   3. Iterate through sorted zones; for each zone, allocate
 *      min(requested, remaining stock) for each resource type.
 *   4. Deduct allocated amount from remaining stock.
 *   5. Record per-step state and final results.
 */
function greedyAllocate(zones, resourceStock, simulationParams = null) {
  let workingZones = zones.map((z) => ({
    _id: z._id,
    name: z.name,
    population: z.population,
    infectionRate: z.infectionRate,
    mortalityRate: z.mortalityRate,
    populationDensity: z.populationDensity,
    hospitalBeds: z.hospitalBeds,
    emergencyLevel: z.emergencyLevel,
    requiredResources: { ...z.requiredResources },
    location: z.location,
  }));

  if (simulationParams) {
    const { infectionMultiplier = 1, bedReduction = 0, newOutbreak = false } = simulationParams;

    workingZones = workingZones.map((z) => ({
      ...z,
      infectionRate: Math.min(100, parseFloat((z.infectionRate * infectionMultiplier).toFixed(2))),
      hospitalBeds: Math.max(0, Math.floor(z.hospitalBeds * (1 - bedReduction / 100))),
    }));

    if (newOutbreak) {
      workingZones.push({
        _id: 'outbreak-sim',
        name: 'Emergency Outbreak Zone (Simulation)',
        population: 450000,
        infectionRate: Math.min(100, parseFloat((88 * infectionMultiplier).toFixed(2))),
        mortalityRate: 14,
        populationDensity: 18000,
        hospitalBeds: Math.max(0, Math.floor(60 * (1 - bedReduction / 100))),
        emergencyLevel: 'Critical',
        requiredResources: {
          vaccines: 8000,
          oxygenCylinders: 300,
          ambulances: 25,
          hospitalBeds: 600,
          medicalKits: 1500,
        },
        location: { lat: 22.5726, lng: 88.3639 },
      });
    }
  }

  const maxDensity = Math.max(...workingZones.map((z) => z.populationDensity || 0), 1);

  // Step 1 & 2: Calculate risk scores and sort — O(n log n)
  const zonesWithScores = workingZones
    .map((zone) => ({ ...zone, riskScore: calculateRiskScore(zone, maxDensity) }))
    .sort((a, b) => b.riskScore - a.riskScore);

  // Step 3 & 4: Greedy allocation — O(n)
  const stock = {};
  RESOURCE_TYPES.forEach((t) => {
    stock[t] = resourceStock[t] !== undefined ? resourceStock[t] : 0;
  });

  const totalAllocated = Object.fromEntries(RESOURCE_TYPES.map((t) => [t, 0]));
  const steps = [];
  const results = [];

  zonesWithScores.forEach((zone, index) => {
    const requested = zone.requiredResources || {};
    const allocated = {};
    const shortfall = {};

    RESOURCE_TYPES.forEach((type) => {
      const req = requested[type] || 0;
      const give = Math.min(req, stock[type] || 0);
      allocated[type] = give;
      shortfall[type] = req - give;
      stock[type] = (stock[type] || 0) - give;
      totalAllocated[type] += give;
    });

    steps.push({
      step: index + 1,
      zoneName: zone.name,
      riskScore: zone.riskScore,
      riskLevel: getRiskLevel(zone.riskScore),
      allocated: { ...allocated },
      remainingStock: { ...stock },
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

  return { results, steps, totalAllocated, finalStock: { ...stock } };
}

module.exports = { greedyAllocate, calculateRiskScore, getRiskLevel, RESOURCE_TYPES };
