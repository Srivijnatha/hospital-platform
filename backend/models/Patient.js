const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  dob: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  bloodGroup: {
    type: String,
    required: true,
  },
  height: {
    type: Number, // in cm
    required: true,
  },
  weight: {
    type: Number, // in kg
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  emergencyContact: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    relation: { type: String, required: true },
  },
  allergies: {
    type: [String],
    default: [],
  },
  medicalConditions: {
    type: [String],
    default: [],
  },
  favorites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  }],
  role: {
    type: String,
    default: 'patient',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Patient', patientSchema);
