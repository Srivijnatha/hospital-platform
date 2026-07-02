const express = require('express');
const router = express.Router();
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Availability = require('../models/Availability');
const Review = require('../models/Review');
const Notification = require('../models/Notification');
const Prescription = require('../models/Prescription');
const { verifyToken, restrictTo } = require('../middleware/auth');

// Apply patient role restriction to all routes below
router.use(verifyToken);
router.use(restrictTo('patient'));

// 1. Get Patient Profile
router.get('/profile', async (req, res) => {
  try {
    const patient = await Patient.findById(req.user.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching profile', error: error.message });
  }
});

// 2. Update Patient Profile
router.put('/profile', async (req, res) => {
  try {
    const patient = await Patient.findById(req.user.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const {
      name, phone, dob, gender, bloodGroup, height, weight, address,
      emergencyContact, allergies, medicalConditions
    } = req.body;

    if (name !== undefined) patient.name = name;
    if (phone !== undefined) patient.phone = phone;
    if (dob !== undefined) patient.dob = new Date(dob);
    if (gender !== undefined) patient.gender = gender;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (height !== undefined) patient.height = Number(height);
    if (weight !== undefined) patient.weight = Number(weight);
    if (address !== undefined) patient.address = address;
    if (emergencyContact !== undefined) patient.emergencyContact = emergencyContact;
    if (allergies !== undefined) patient.allergies = allergies;
    if (medicalConditions !== undefined) patient.medicalConditions = medicalConditions;

    await patient.save();
    res.json({ message: 'Profile updated successfully', patient });
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// 3. Search / Filter / Sort Approved Doctors
router.get('/doctors', async (req, res) => {
  try {
    const {
      name, department, specialization, experience, minFee, maxFee,
      rating, gender, availableToday, availableTomorrow, language, sort
    } = req.query;

    const query = { status: 'approved' };

    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }
    if (department) {
      query.department = department;
    }
    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    if (experience) {
      query.experience = { $gte: Number(experience) };
    }
    if (minFee || maxFee) {
      query.consultationFee = {};
      if (minFee) query.consultationFee.$gte = Number(minFee);
      if (maxFee) query.consultationFee.$lte = Number(maxFee);
    }
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }
    if (gender) {
      query.gender = gender;
    }
    if (language) {
      query.languages = { $in: [new RegExp(language, 'i')] };
    }

    // Availability checks
    if (availableToday === 'true' || availableTomorrow === 'true') {
      const targetDate = new Date();
      if (availableTomorrow === 'true') {
        targetDate.setDate(targetDate.getDate() + 1);
      }
      
      const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const targetDay = weekdays[targetDate.getDay()];

      // Find availabilities configured for this weekday
      const activeAvails = await Availability.find({
        'slotsConfig.day': targetDay,
        holidays: { $ne: targetDate.setHours(0,0,0,0) }
      });

      // Filter out doctor ids with leaves on this date
      const availableDocIds = [];
      for (const av of activeAvails) {
        const hasLeave = av.leaveRequests.some(l => 
          l.status === 'approved' && 
          targetDate >= new Date(l.startDate).setHours(0,0,0,0) && 
          targetDate <= new Date(l.endDate).setHours(23,59,59,999)
        );
        if (!hasLeave) {
          availableDocIds.push(av.doctorId);
        }
      }

      query._id = { $in: availableDocIds };
    }

    // Build sorting options
    let sortOptions = {};
    if (sort === 'fee_low') {
      sortOptions = { consultationFee: 1 };
    } else if (sort === 'fee_high') {
      sortOptions = { consultationFee: -1 };
    } else if (sort === 'experience') {
      sortOptions = { experience: -1 };
    } else if (sort === 'rating') {
      sortOptions = { rating: -1 };
    } else {
      sortOptions = { name: 1 }; // Default sort alphabetically
    }

    const doctors = await Doctor.find(query).sort(sortOptions);
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching doctors', error: error.message });
  }
});

// 4. Fetch Doctor Details (reviews populated)
router.get('/doctors/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor || doctor.status !== 'approved') {
      return res.status(404).json({ message: 'Doctor not found or not approved' });
    }

    const reviews = await Review.find({ doctorId: doctor._id })
      .populate('patientId', 'name profilePhoto')
      .sort({ createdAt: -1 });

    const availability = await Availability.findOne({ doctorId: doctor._id });

    res.json({ doctor, reviews, availability });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching doctor details', error: error.message });
  }
});

// Dynamic slots list generation
router.get('/doctors/:id/slots', async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) {
      return res.status(400).json({ message: 'Date query is required' });
    }

    const docId = req.params.id;
    const avail = await Availability.findOne({ doctorId: docId });
    if (!avail) {
      return res.json({ slots: [] }); // No availability configured
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // 1. Check holiday or leave
    if (checkLeaveOrHoliday(avail, bookingDate)) {
      return res.json({ slots: [] });
    }

    // 2. Check weekday match
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bookingDay = weekdays[bookingDate.getDay()];
    const dayConfig = avail.slotsConfig.find(s => s.day === bookingDay);
    if (!dayConfig) {
      return res.json({ slots: [] }); // Doctor doesn't work this day
    }

    // 3. Check max patients cap
    const dailyAppointmentsCount = await Appointment.countDocuments({
      doctorId: docId,
      date: bookingDate,
      status: { $in: ['pending', 'confirmed', 'completed'] }
    });

    if (dailyAppointmentsCount >= avail.maxPatients) {
      return res.json({ slots: [] }); // Max capacity reached
    }

    // 4. Generate daily slots list
    const generateSlots = (startTime, endTime, duration) => {
      const slots = [];
      let [startH, startM] = startTime.split(':').map(Number);
      let [endH, endM] = endTime.split(':').map(Number);

      let current = new Date();
      current.setHours(startH, startM, 0, 0);
      const endLimit = new Date();
      endLimit.setHours(endH, endM, 0, 0);

      while (current < endLimit) {
        let next = new Date(current.getTime() + duration * 60000);
        if (next > endLimit) break;
        
        const formatTime = (d) => {
          let h = d.getHours();
          let m = d.getMinutes();
          let ampm = h >= 12 ? 'PM' : 'AM';
          h = h % 12;
          h = h ? h : 12;
          m = m < 10 ? '0' + m : m;
          return `${h}:${m} ${ampm}`;
        };

        slots.push(`${formatTime(current)} - ${formatTime(next)}`);
        current = next;
      }
      return slots;
    };

    const allSlots = generateSlots(dayConfig.startTime, dayConfig.endTime, avail.slotDuration);

    // 5. Query already booked slots
    const bookedAppointments = await Appointment.find({
      doctorId: docId,
      date: bookingDate,
      status: { $in: ['pending', 'confirmed', 'completed'] }
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map(a => a.timeSlot);

    // 6. Filter booked slots
    const availableSlots = allSlots.filter(s => !bookedSlots.includes(s));

    res.json({ slots: availableSlots });
  } catch (error) {
    res.status(500).json({ message: 'Error generating slots', error: error.message });
  }
});

// 5. Get Patient Appointments (Upcoming & History)
router.get('/appointments', async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization department qualification profilePhoto consultationFee')
      .populate('prescriptionId')
      .sort({ date: -1, timeSlot: -1 });
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
});

// Helper: Check if date is holiday or approved leave
const checkLeaveOrHoliday = (availability, targetDate) => {
  const checkTime = new Date(targetDate).setHours(0,0,0,0);
  
  // Check holidays
  const isHoliday = availability.holidays.some(h => new Date(h).getTime() === checkTime);
  if (isHoliday) return true;

  // Check leaves
  const isLeave = availability.leaveRequests.some(l => 
    l.status === 'approved' && 
    checkTime >= new Date(l.startDate).setHours(0,0,0,0) && 
    checkTime <= new Date(l.endDate).setHours(23,59,59,999)
  );
  return isLeave;
};

// 6. Book an Appointment
router.post('/appointments', async (req, res) => {
  try {
    const { doctorId, date, timeSlot } = req.body;
    if (!doctorId || !date || !timeSlot) {
      return res.status(400).json({ message: 'Doctor ID, date, and timeslot are required' });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || doctor.status !== 'approved') {
      return res.status(404).json({ message: 'Doctor is not available for booking.' });
    }

    const bookingDate = new Date(date);
    bookingDate.setHours(0, 0, 0, 0);

    // A. Check Patient Double Booking (same date and timeSlot)
    const doubleBooked = await Appointment.findOne({
      patientId: req.user.id,
      date: bookingDate,
      timeSlot: timeSlot,
      status: { $in: ['pending', 'confirmed', 'completed'] }
    });

    if (doubleBooked) {
      return res.status(400).json({ message: 'You have already booked another appointment at this date and timeslot.' });
    }

    // B. Check Doctor Availability Config
    const avail = await Availability.findOne({ doctorId });
    if (!avail) {
      return res.status(400).json({ message: 'Doctor has not configured availability.' });
    }

    // Check holiday or leave
    if (checkLeaveOrHoliday(avail, bookingDate)) {
      return res.status(400).json({ message: 'Doctor is on leave or holiday on this date.' });
    }

    // Check weekday match
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const bookingDay = weekdays[bookingDate.getDay()];
    const hasDayConfig = avail.slotsConfig.some(s => s.day === bookingDay);
    if (!hasDayConfig) {
      return res.status(400).json({ message: `Doctor does not work on ${bookingDay}s.` });
    }

    // C. Check Doctor's Max Patients Constraint
    const dailyAppointmentsCount = await Appointment.countDocuments({
      doctorId,
      date: bookingDate,
      status: { $in: ['pending', 'confirmed', 'completed'] }
    });

    if (dailyAppointmentsCount >= avail.maxPatients) {
      return res.status(400).json({ message: 'Doctor has reached maximum patient capacity for this date.' });
    }

    // D. Check Slot Already Booked
    const slotBooked = await Appointment.findOne({
      doctorId,
      date: bookingDate,
      timeSlot,
      status: { $in: ['pending', 'confirmed', 'completed'] }
    });

    if (slotBooked) {
      return res.status(400).json({ message: 'This timeslot has already been booked. Please choose another slot.' });
    }

    // Create the Appointment
    const newAppointment = new Appointment({
      patientId: req.user.id,
      doctorId,
      date: bookingDate,
      timeSlot,
      feePaid: doctor.consultationFee,
      status: 'pending', // default to pending until Doctor confirms
    });

    await newAppointment.save();

    // Notify Doctor
    await Notification.create({
      userId: doctorId,
      userModel: 'Doctor',
      title: 'New Appointment Booked',
      message: `A new appointment has been requested for ${bookingDate.toDateString()} at ${timeSlot}.`,
    });

    res.status(201).json({ message: 'Appointment booked successfully! Status is pending doctor confirmation.', appointment: newAppointment });
  } catch (error) {
    res.status(500).json({ message: 'Error booking appointment', error: error.message });
  }
});

// 7. Cancel Appointment
router.post('/appointments/:id/cancel', async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel a completed appointment' });
    }

    appointment.status = 'cancelled';
    appointment.cancellationReason = cancellationReason || 'Cancelled by patient';
    await appointment.save();

    // Notify Doctor
    await Notification.create({
      userId: appointment.doctorId,
      userModel: 'Doctor',
      title: 'Appointment Cancelled',
      message: `The appointment scheduled on ${new Date(appointment.date).toDateString()} at ${appointment.timeSlot} has been cancelled by the patient.`,
    });

    res.json({ message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling appointment', error: error.message });
  }
});

// 8. Submit Review for Completed Appointment
router.post('/appointments/:id/review', async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required' });
    }

    const appointment = await Appointment.findOne({ _id: req.params.id, patientId: req.user.id });
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status !== 'completed') {
      return res.status(400).json({ message: 'You can only review completed appointments.' });
    }

    const existingReview = await Review.findOne({ appointmentId: appointment._id });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already submitted a review for this appointment.' });
    }

    // Save review
    const newReview = new Review({
      patientId: req.user.id,
      doctorId: appointment.doctorId,
      appointmentId: appointment._id,
      rating: Number(rating),
      comment,
    });
    await newReview.save();

    // Recalculate doctor rating and review count
    const stats = await Review.aggregate([
      { $match: { doctorId: appointment.doctorId } },
      {
        $group: {
          _id: null,
          avgRating: { $avg: '$rating' },
          total: { $sum: 1 }
        }
      }
    ]);

    if (stats.length > 0) {
      await Doctor.findByIdAndUpdate(appointment.doctorId, {
        rating: Number(stats[0].avgRating.toFixed(1)),
        totalReviews: stats[0].total
      });
    }

    // Notify Doctor
    await Notification.create({
      userId: appointment.doctorId,
      userModel: 'Doctor',
      title: 'New Patient Review',
      message: `A patient left a ${rating}-star review for your consultation.`,
    });

    res.status(201).json({ message: 'Review submitted successfully!', review: newReview });
  } catch (error) {
    res.status(500).json({ message: 'Error submitting review', error: error.message });
  }
});

// 9. Fetch Notifications
router.get('/notifications', async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id, userModel: 'Patient' })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
});

// 10. Medical Records Timeline (completed appointments + prescriptions)
router.get('/medical-records', async (req, res) => {
  try {
    const records = await Appointment.find({ patientId: req.user.id, status: 'completed' })
      .populate('doctorId', 'name specialization department')
      .populate('prescriptionId')
      .sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching medical records', error: error.message });
  }
});

// 11. Toggle Favorite Doctor
router.put('/favorites/:doctorId', async (req, res) => {
  try {
    const patient = await Patient.findById(req.user.id);
    const docId = req.params.doctorId;

    const index = patient.favorites.indexOf(docId);
    let isFavorite = false;
    if (index > -1) {
      patient.favorites.splice(index, 1);
    } else {
      patient.favorites.push(docId);
      isFavorite = true;
    }

    await patient.save();
    res.json({ message: isFavorite ? 'Doctor added to favorites' : 'Doctor removed from favorites', favorites: patient.favorites });
  } catch (error) {
    res.status(500).json({ message: 'Error toggling favorite doctor', error: error.message });
  }
});

module.exports = router;
