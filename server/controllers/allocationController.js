const Zone = require('../models/Zone');
const Resource = require('../models/Resource');
const Allocation = require('../models/Allocation');
const { greedyAllocate, RESOURCE_TYPES } = require('../utils/greedyAllocator');

exports.runAllocation = async (req, res) => {
  try {
    const zones = await Zone.find().lean();
    if (zones.length === 0) return res.status(400).json({ message: 'No zones found. Add zones first.' });

    const resources = await Resource.find().lean();
    if (resources.length === 0)
      return res.status(400).json({ message: 'No resources found. Run seed script first.' });

    const resourceStock = {};
    resources.forEach((r) => {
      resourceStock[r.type] = r.totalAvailable;
    });

    const { results, steps, totalAllocated, finalStock } = greedyAllocate(zones, resourceStock);

    // Persist allocation run
    const allocation = await Allocation.create({
      zones: results,
      steps,
      totalAllocated,
      finalStock,
      zonesCount: zones.length,
      createdBy: req.userId,
      simulationParams: null,
    });

    // Update resource documents with latest allocation totals
    for (const type of RESOURCE_TYPES) {
      await Resource.findOneAndUpdate(
        { type },
        {
          allocated: totalAllocated[type] || 0,
          remaining: (resourceStock[type] || 0) - (totalAllocated[type] || 0),
        }
      );
    }

    res.status(201).json(allocation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllocations = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const allocations = await Allocation.find({ simulationParams: null })
      .select('zonesCount totalAllocated finalStock timestamp createdBy')
      .sort({ timestamp: -1 })
      .limit(limit)
      .populate('createdBy', 'name email');
    res.json(allocations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllocation = async (req, res) => {
  try {
    const allocation = await Allocation.findById(req.params.id).populate('createdBy', 'name email');
    if (!allocation) return res.status(404).json({ message: 'Allocation not found' });
    res.json(allocation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
