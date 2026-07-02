const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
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
  address: {
    type: String,
    required: true,
  },
  // Professional info
  qualification: {
    type: String,
    required: true,
  },
  specialization: {
    type: String,
    required: true,
  },
  registrationNumber: {
    type: String,
    required: true,
    unique: true,
  },
  experience: {
    type: Number,
    required: true,
  },
  consultationFee: {
    type: Number,
    required: true,
  },
  languages: {
    type: [String],
    default: [],
  },
  // Hospital info
  department: {
    type: String,
    required: true,
  },
  branch: {
    type: String,
    required: true,
  },
  biography: {
    type: String,
    default: '',
  },
  awards: {
    type: [String],
    default: [],
  },
  certifications: {
    type: [String],
    default: [],
  },
  // File uploads (store path strings)
  profilePhoto: {
    type: String,
    default: '',
  },
  degreeCertificate: {
    type: String,
    default: '',
  },
  medicalLicense: {
    type: String,
    default: '',
  },
  governmentId: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'suspended'],
    default: 'approved',
  },
  rating: {
    type: Number,
    default: 0,
  },
  totalReviews: {
    type: Number,
    default: 0,
  },
  role: {
    type: String,
    default: 'doctor',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Doctor', doctorSchema);
