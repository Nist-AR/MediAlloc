const mongoose = require('mongoose');

const resourceBreakdownSchema = new mongoose.Schema(
  {
    vaccines: { type: Number, default: 0 },
    oxygenCylinders: { type: Number, default: 0 },
    ambulances: { type: Number, default: 0 },
    hospitalBeds: { type: Number, default: 0 },
    medicalKits: { type: Number, default: 0 },
  },
  { _id: false }
);

const zoneResultSchema = new mongoose.Schema(
  {
    zoneId: { type: mongoose.Schema.Types.ObjectId, ref: 'Zone' },
    zoneName: String,
    riskScore: Number,
    riskLevel: String,
    requested: resourceBreakdownSchema,
    allocated: resourceBreakdownSchema,
    shortfall: resourceBreakdownSchema,
  },
  { _id: false }
);

const stepSchema = new mongoose.Schema(
  {
    step: Number,
    zoneName: String,
    riskScore: Number,
    riskLevel: String,
    allocated: resourceBreakdownSchema,
    remainingStock: resourceBreakdownSchema,
  },
  { _id: false }
);

const allocationSchema = new mongoose.Schema(
  {
    zones: [zoneResultSchema],
    steps: [stepSchema],
    totalAllocated: resourceBreakdownSchema,
    finalStock: resourceBreakdownSchema,
    zonesCount: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    simulationParams: { type: Object, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Allocation', allocationSchema);
