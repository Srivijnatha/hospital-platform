const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');
const Prescription = require('../models/Prescription');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const Patient = require('../models/Patient');
const { verifyToken, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Apply doctor role restriction to all routes
router.use(verifyToken);
router.use(restrictTo('doctor'));

// 1. Fetch Doctor Profile
router.get('/profile', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// 2. Update Doctor Profile
router.put('/profile', upload.single('profilePhoto'), async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found' });
    }

    const { biography, consultationFee, languages, experience, awards, certifications } = req.body;

    if (biography !== undefined) doctor.biography = biography;
    if (consultationFee !== undefined) doctor.consultationFee = Number(consultationFee);
    if (experience !== undefined) doctor.experience = Number(experience);

    const parseArray = (val) => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      try { return JSON.parse(val); } catch { return val.split(',').map(s => s.trim()); }
    };

    if (languages !== undefined) doctor.languages = parseArray(languages);
    if (awards !== undefined) doctor.awards = parseArray(awards);
    if (certifications !== undefined) doctor.certifications = parseArray(certifications);

    if (req.file) {
      doctor.profilePhoto = `/uploads/${req.file.filename}`;
    }

    await doctor.save();

    // Notify admins about profile update
    const admins = await Admin.find({});
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        userModel: 'Admin',
        title: 'Doctor Profile Updated',
        message: `Dr. ${doctor.name} has updated their profile details.`,
      });
    }

    res.json({ message: 'Profile updated successfully', doctor });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// 3. Fetch Availability Configuration
router.get('/availability', async (req, res) => {
  try {
    let avail = await Availability.findOne({ doctorId: req.user.id });
    if (!avail) {
      avail = new Availability({ doctorId: req.user.id, slotsConfig: [] });
      await avail.save();
    }
    res.json(avail);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching availability', error: error.message });
  }
});

// 4. Update Availability Configuration
router.post('/availability', async (req, res) => {
  try {
    const { slotsConfig, slotDuration, maxPatients, holidays, leaveRequests } = req.body;

    let avail = await Availability.findOne({ doctorId: req.user.id });
    if (!avail) {
      avail = new Availability({ doctorId: req.user.id });
    }

    if (slotsConfig !== undefined) avail.slotsConfig = slotsConfig;
    if (slotDuration !== undefined) avail.slotDuration = Number(slotDuration);
    if (maxPatients !== undefined) avail.maxPatients = Number(maxPatients);
    if (holidays !== undefined) avail.holidays = holidays.map(h => new Date(h));
    if (leaveRequests !== undefined) avail.leaveRequests = leaveRequests;

    await avail.save();
    res.json({ message: 'Availability updated successfully', availability: avail });
  } catch (error) {
    res.status(500).json({ message: 'Error updating availability', error: error.message });
  }
});

// 5. Fetch Doctor's Appointments
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.user.id })
      .populate('patientId', 'name email phone dob gender bloodGroup weight height emergencyContact allergies medicalConditions')
      .populate('prescriptionId')
      .sort({ date: 1, timeSlot: 1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
});

// 6. Update Appointment Status (Accept, Reject, Reschedule, Complete)
router.put('/appointments/:id/status', async (req, res) => {
  try {
    const { status, cancellationReason, date, timeSlot, consultationNotes } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.user.id });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (status) appointment.status = status;
    if (cancellationReason) appointment.cancellationReason = cancellationReason;
    if (consultationNotes) appointment.consultationNotes = consultationNotes;

    // Reschedule appointment
    if (date && timeSlot) {
      appointment.date = new Date(date);
      appointment.timeSlot = timeSlot;
      appointment.status = 'confirmed'; // Auto-confirm rescheduled
    }

    await appointment.save();

    // Create patient notification
    await Notification.create({
      userId: appointment.patientId,
      userModel: 'Patient',
      title: `Appointment Status: ${appointment.status.toUpperCase()}`,
      message: `Your appointment with Dr. ${req.user.name} on ${new Date(appointment.date).toDateString()} at ${appointment.timeSlot} is now ${appointment.status}.`,
    });

    res.json({ message: `Appointment status updated to ${appointment.status}`, appointment });
  } catch (error) {
    res.status(500).json({ message: 'Error updating appointment status', error: error.message });
  }
});

// 7. Write Prescription for Appointment
router.post('/appointments/:id/prescription', async (req, res) => {
  try {
    const { diagnosis, medicines, labTests } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.user.id });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Save Prescription
    const prescription = new Prescription({
      appointmentId: appointment._id,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      diagnosis,
      medicines,
      labTests: labTests || [],
    });

    await prescription.save();

    // Link back to appointment
    appointment.prescriptionId = prescription._id;
    appointment.status = 'completed'; // Auto-mark completed when prescription is written
    await appointment.save();

    // Notify patient
    await Notification.create({
      userId: appointment.patientId,
      userModel: 'Patient',
      title: 'Prescription Uploaded',
      message: `Dr. ${req.user.name} has uploaded a prescription for your visit.`,
    });

    res.status(201).json({ message: 'Prescription created successfully', prescription });
  } catch (error) {
    res.status(500).json({ message: 'Error writing prescription', error: error.message });
  }
});

// 8. Doctor Analytics Dashboard Stats
router.get('/stats', async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctorId: req.user.id });
    const doctor = await Doctor.findById(req.user.id);

    const today = new Date();
    today.setHours(0,0,0,0);
    const endToday = new Date();
    endToday.setHours(23,59,59,999);

    const todayCount = appointments.filter(a => a.date >= today && a.date <= endToday).length;
    const upcomingCount = appointments.filter(a => a.date > endToday && a.status === 'confirmed').length;
    const completedCount = appointments.filter(a => a.status === 'completed').length;
    const cancelledCount = appointments.filter(a => a.status === 'cancelled').length;

    // Monthly Earnings
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthlyEarnings = appointments
      .filter(a => a.date >= currentMonthStart && ['confirmed', 'completed'].includes(a.status))
      .reduce((sum, a) => sum + a.feePaid, 0);

    // Unique patients count
    const patientIds = appointments.map(a => a.patientId.toString());
    const uniquePatients = [...new Set(patientIds)].length;

    // Average rating & Reviews
    const reviews = await Review.find({ doctorId: req.user.id }).populate('patientId', 'name profilePhoto');
    const averageRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 0;

    // Appointment Trends (Group by day of week)
    const dayOfWeekNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayCounts = { Sunday: 0, Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0 };
    appointments.forEach(a => {
      const dayName = dayOfWeekNames[new Date(a.date).getDay()];
      dayCounts[dayName]++;
    });

    let mostCommonDay = 'N/A';
    let maxDayCount = -1;
    Object.keys(dayCounts).forEach(day => {
      if (dayCounts[day] > maxDayCount) {
        maxDayCount = dayCounts[day];
        mostCommonDay = day;
      }
    });

    // Repeat patient rate
    let repeatPatientPercentage = 0;
    if (patientIds.length > 0) {
      const freq = {};
      patientIds.forEach(id => freq[id] = (freq[id] || 0) + 1);
      const repeats = Object.values(freq).filter(c => c > 1).length;
      repeatPatientPercentage = ((repeats / uniquePatients) * 100).toFixed(1);
    }

    // Completion rate
    const totalApps = appointments.length;
    const completionRate = totalApps > 0 ? ((completedApps = appointments.filter(a => a.status === 'completed').length) / totalApps * 100).toFixed(1) : 0;

    // Patient demographics (Genders of booking patients)
    const distinctPatientObjects = await Patient.find({ _id: { $in: [...new Set(patientIds)] } });
    const genderCounts = {};
    distinctPatientObjects.forEach(p => {
      genderCounts[p.gender] = (genderCounts[p.gender] || 0) + 1;
    });
    const demographics = Object.keys(genderCounts).map(g => ({ name: g, value: genderCounts[g] }));

    res.json({
      todayAppointments: todayCount,
      upcomingAppointments: upcomingCount,
      completedAppointments: completedCount,
      cancelledAppointments: cancelledCount,
      monthlyEarnings,
      totalPatients: uniquePatients,
      averageRating,
      reviews,
      mostCommonDay,
      repeatPatientPercentage,
      completionRate,
      demographics,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching doctor stats', error: error.message });
  }
});

// Import Admin model at top or reference dynamically
const Admin = require('../models/Admin');

module.exports = router;
