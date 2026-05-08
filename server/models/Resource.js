const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['vaccines', 'oxygenCylinders', 'ambulances', 'hospitalBeds', 'medicalKits'],
      unique: true,
      required: true,
    },
    label: { type: String, required: true },
    totalAvailable: { type: Number, default: 0, min: 0 },
    allocated: { type: Number, default: 0, min: 0 },
    remaining: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resource', resourceSchema);
