const router = require('express').Router();
const auth = require('../middleware/auth');
const Zone = require('../models/Zone');
const Resource = require('../models/Resource');
const { greedyAllocate } = require('../utils/greedyAllocator');

router.use(auth);

router.post('/', async (req, res) => {
  try {
    const zones = await Zone.find();
    if (zones.length === 0) return res.status(400).json({ message: 'No zones found' });

    const resources = await Resource.find();
    const resourceStock = {};
    resources.forEach((r) => {
      resourceStock[r.type] = r.totalAvailable;
    });

    const simulationParams = {
      infectionMultiplier: parseFloat(req.body.infectionMultiplier) || 1,
      bedReduction: parseFloat(req.body.bedReduction) || 0,
      newOutbreak: req.body.newOutbreak === true || req.body.newOutbreak === 'true',
    };

    // Baseline (no modifications)
    const baseline = greedyAllocate(zones, resourceStock);
    // Simulated
    const simulated = greedyAllocate(zones, resourceStock, simulationParams);

    res.json({ baseline, simulated, simulationParams });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
