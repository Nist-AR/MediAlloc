require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Zone = require('./models/Zone');
const Resource = require('./models/Resource');

// Risk score formula: infectionRate*0.4 + mortalityRate*0.3 + densityNorm*0.2 + hospitalShortage*0.1
// Thresholds: Critical >0.55 | High >0.35 | Medium >0.18 | Low <=0.18
// maxDensity across all zones = 36000 (Mumbai)
const SAMPLE_ZONES = [
  {
    // score ≈ 0.88*0.4 + 0.16*0.3 + 1.00*0.2 + 0.75*0.1 = 0.675 → Critical
    name: 'Downtown Mumbai',
    population: 1400000,
    infectionRate: 88,
    mortalityRate: 16,
    populationDensity: 36000,
    hospitalBeds: 280,
    emergencyLevel: 'Critical',
    requiredResources: { vaccines: 14000, oxygenCylinders: 560, ambulances: 44, hospitalBeds: 1100, medicalKits: 2400 },
    location: { lat: 18.9388, lng: 72.8354 },
  },
  {
    // score ≈ 0.82*0.4 + 0.14*0.3 + 0.889*0.2 + 0.68*0.1 = 0.616 → Critical
    name: 'Delhi Central (Connaught Place)',
    population: 1200000,
    infectionRate: 82,
    mortalityRate: 14,
    populationDensity: 32000,
    hospitalBeds: 320,
    emergencyLevel: 'Critical',
    requiredResources: { vaccines: 12000, oxygenCylinders: 480, ambulances: 38, hospitalBeds: 1000, medicalKits: 2000 },
    location: { lat: 28.6315, lng: 77.2167 },
  },
  {
    // score ≈ 0.78*0.4 + 0.12*0.3 + 0.778*0.2 + 0.663*0.1 = 0.570 → Critical
    name: 'Kolkata South',
    population: 950000,
    infectionRate: 78,
    mortalityRate: 12,
    populationDensity: 28000,
    hospitalBeds: 290,
    emergencyLevel: 'Critical',
    requiredResources: { vaccines: 10000, oxygenCylinders: 390, ambulances: 32, hospitalBeds: 860, medicalKits: 1700 },
    location: { lat: 22.5196, lng: 88.3468 },
  },
  {
    // score ≈ 0.65*0.4 + 0.09*0.3 + 0.556*0.2 + 0.485*0.1 = 0.447 → High
    name: 'Hyderabad Old City',
    population: 820000,
    infectionRate: 65,
    mortalityRate: 9,
    populationDensity: 20000,
    hospitalBeds: 350,
    emergencyLevel: 'High',
    requiredResources: { vaccines: 8000, oxygenCylinders: 290, ambulances: 26, hospitalBeds: 680, medicalKits: 1400 },
    location: { lat: 17.4065, lng: 78.4772 },
  },
  {
    // score ≈ 0.58*0.4 + 0.08*0.3 + 0.472*0.2 + 0.387*0.1 = 0.389 → High
    name: 'Chennai North',
    population: 720000,
    infectionRate: 58,
    mortalityRate: 8,
    populationDensity: 17000,
    hospitalBeds: 380,
    emergencyLevel: 'High',
    requiredResources: { vaccines: 7000, oxygenCylinders: 240, ambulances: 22, hospitalBeds: 620, medicalKits: 1200 },
    location: { lat: 13.1543, lng: 80.2618 },
  },
  {
    // score ≈ 0.60*0.4 + 0.09*0.3 + 0.444*0.2 + 0.333*0.1 = 0.389 → High
    name: 'Ahmedabad Central',
    population: 640000,
    infectionRate: 60,
    mortalityRate: 9,
    populationDensity: 16000,
    hospitalBeds: 400,
    emergencyLevel: 'High',
    requiredResources: { vaccines: 6000, oxygenCylinders: 210, ambulances: 18, hospitalBeds: 600, medicalKits: 1100 },
    location: { lat: 23.0225, lng: 72.5714 },
  },
  {
    // score ≈ 0.42*0.4 + 0.05*0.3 + 0.333*0.2 + 0*0.1 = 0.250 → Medium
    name: 'Bengaluru East (Whitefield)',
    population: 580000,
    infectionRate: 42,
    mortalityRate: 5,
    populationDensity: 12000,
    hospitalBeds: 520,
    emergencyLevel: 'Medium',
    requiredResources: { vaccines: 5000, oxygenCylinders: 160, ambulances: 14, hospitalBeds: 380, medicalKits: 900 },
    location: { lat: 12.9784, lng: 77.6408 },
  },
  {
    // score ≈ 0.38*0.4 + 0.045*0.3 + 0.278*0.2 + 0*0.1 = 0.221 → Medium
    name: 'Pune Industrial (Pimpri-Chinchwad)',
    population: 500000,
    infectionRate: 38,
    mortalityRate: 4.5,
    populationDensity: 10000,
    hospitalBeds: 460,
    emergencyLevel: 'Medium',
    requiredResources: { vaccines: 4500, oxygenCylinders: 130, ambulances: 12, hospitalBeds: 320, medicalKits: 780 },
    location: { lat: 18.6299, lng: 73.7997 },
  },
  {
    // score ≈ 0.34*0.4 + 0.05*0.3 + 0.139*0.2 + 0.25*0.1 = 0.204 → Medium
    name: 'Jaipur Rural (Sanganer)',
    population: 320000,
    infectionRate: 34,
    mortalityRate: 5,
    populationDensity: 5000,
    hospitalBeds: 150,
    emergencyLevel: 'Medium',
    requiredResources: { vaccines: 3500, oxygenCylinders: 100, ambulances: 9, hospitalBeds: 200, medicalKits: 650 },
    location: { lat: 26.8148, lng: 75.7966 },
  },
  {
    // score ≈ 0.28*0.4 + 0.038*0.3 + 0.05*0.2 + 0.333*0.1 = 0.166 → Low
    name: 'Rural Odisha (Koraput District)',
    population: 200000,
    infectionRate: 28,
    mortalityRate: 3.8,
    populationDensity: 1800,
    hospitalBeds: 120,
    emergencyLevel: 'Low',
    requiredResources: { vaccines: 2800, oxygenCylinders: 80, ambulances: 7, hospitalBeds: 180, medicalKits: 500 },
    location: { lat: 18.8135, lng: 82.7136 },
  },
];

// Total requested across all zones:
//   vaccines: 72,800  | oxygenCylinders: 2,640 | ambulances: 222
//   hospitalBeds: 5,940 | medicalKits: 12,630
// Available ≈ 75% of total → Critical+High zones fully covered, Medium/Low face shortfall
const SAMPLE_RESOURCES = [
  { type: 'vaccines', label: 'Vaccines', totalAvailable: 50000 },
  { type: 'oxygenCylinders', label: 'Oxygen Cylinders', totalAvailable: 2000 },
  { type: 'ambulances', label: 'Ambulances', totalAvailable: 160 },
  { type: 'hospitalBeds', label: 'Hospital Beds', totalAvailable: 4200 },
  { type: 'medicalKits', label: 'Medical Kits', totalAvailable: 9000 },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Create demo user
    let demoUser = await User.findOne({ email: 'demo@healthcare.gov.in' });
    if (!demoUser) {
      const passwordHash = await bcrypt.hash('demo1234', 10);
      demoUser = await User.create({ name: 'Demo User', email: 'demo@healthcare.gov.in', passwordHash });
      console.log('Demo user created: demo@healthcare.gov.in / demo1234');
    } else {
      console.log('Demo user already exists');
    }

    // Seed zones
    await Zone.deleteMany({});
    const zones = await Zone.insertMany(SAMPLE_ZONES.map((z) => ({ ...z, createdBy: demoUser._id })));
    console.log(`Seeded ${zones.length} zones`);

    // Seed resources (upsert)
    for (const r of SAMPLE_RESOURCES) {
      await Resource.findOneAndUpdate(
        { type: r.type },
        { ...r, allocated: 0, remaining: r.totalAvailable },
        { upsert: true, new: true }
      );
    }
    console.log('Seeded 5 resource types');

    console.log('\nSeed complete!');
    console.log('Demo login → email: demo@healthcare.gov.in  password: demo1234');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
