const Resource = require('../models/Resource');

exports.getResources = async (req, res) => {
  try {
    const resources = await Resource.find().sort({ type: 1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateResource = async (req, res) => {
  try {
    const { totalAvailable } = req.body;
    if (totalAvailable === undefined || totalAvailable < 0)
      return res.status(400).json({ message: 'Invalid totalAvailable value' });

    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });

    resource.totalAvailable = totalAvailable;
    resource.remaining = Math.max(0, totalAvailable - resource.allocated);
    await resource.save();

    res.json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getResourceSummary = async (req, res) => {
  try {
    const resources = await Resource.find();
    const summary = {
      totalAvailable: 0,
      totalAllocated: 0,
      totalRemaining: 0,
    };
    resources.forEach((r) => {
      summary.totalAvailable += r.totalAvailable;
      summary.totalAllocated += r.allocated;
      summary.totalRemaining += r.remaining;
    });
    res.json(summary);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
