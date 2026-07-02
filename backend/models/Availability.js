const mongoose = require('mongoose');

const leaveRequestSchema = new mongoose.Schema({
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
});

const slotConfigSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true,
  },
  startTime: {
    type: String, // "09:00" (24h format)
    required: true,
  },
  endTime: {
    type: String, // "17:00" (24h format)
    required: true,
  },
});

const availabilitySchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
    unique: true,
  },
  slotsConfig: [slotConfigSchema],
  slotDuration: {
    type: Number, // duration in minutes
    default: 30,
  },
  maxPatients: {
    type: Number,
    default: 20,
  },
  holidays: {
    type: [Date],
    default: [],
  },
  leaveRequests: [leaveRequestSchema],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Availability', availabilitySchema);
