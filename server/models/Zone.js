const mongoose = require('mongoose');

const requiredResourcesSchema = new mongoose.Schema(
  {
    vaccines: { type: Number, default: 0 },
    oxygenCylinders: { type: Number, default: 0 },
    ambulances: { type: Number, default: 0 },
    hospitalBeds: { type: Number, default: 0 },
    medicalKits: { type: Number, default: 0 },
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false }
);

const zoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    population: { type: Number, required: true, min: 0 },
    infectionRate: { type: Number, required: true, min: 0, max: 100 },
    mortalityRate: { type: Number, required: true, min: 0, max: 100 },
    populationDensity: { type: Number, required: true, min: 0 },
    hospitalBeds: { type: Number, required: true, min: 0 },
    emergencyLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    requiredResources: { type: requiredResourcesSchema, default: () => ({}) },
    location: { type: locationSchema, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Zone', zoneSchema);
