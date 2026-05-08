const Zone = require('../models/Zone');

exports.getZones = async (req, res) => {
  try {
    const filter = {};
    if (req.query.emergencyLevel) filter.emergencyLevel = req.query.emergencyLevel;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };

    const zones = await Zone.find(filter).sort({ createdAt: -1 });
    res.json(zones);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getZone = async (req, res) => {
  try {
    const zone = await Zone.findById(req.params.id);
    if (!zone) return res.status(404).json({ message: 'Zone not found' });
    res.json(zone);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createZone = async (req, res) => {
  try {
    const zone = await Zone.create({ ...req.body, createdBy: req.userId });
    res.status(201).json(zone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateZone = async (req, res) => {
  try {
    const zone = await Zone.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!zone) return res.status(404).json({ message: 'Zone not found' });
    res.json(zone);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteZone = async (req, res) => {
  try {
    const zone = await Zone.findByIdAndDelete(req.params.id);
    if (!zone) return res.status(404).json({ message: 'Zone not found' });
    res.json({ message: 'Zone deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await Zone.countDocuments();
    const critical = await Zone.countDocuments({ emergencyLevel: 'Critical' });
    const high = await Zone.countDocuments({ emergencyLevel: 'High' });
    res.json({ total, critical, high });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
