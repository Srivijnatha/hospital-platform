const express = require('express');
const router = express.Router();
const Admin = require('../models/Admin');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { verifyToken, restrictTo } = require('../middleware/auth');

// Apply admin role restriction to all routes below
router.use(verifyToken);
router.use(restrictTo('admin'));

// 1. Dashboard Overview Stats (KPIs)
router.get('/stats', async (req, res) => {
  try {
    const totalDoctors = await Doctor.countDocuments({});
    const pendingApps = await Doctor.countDocuments({ status: 'pending' });
    const approvedDocs = await Doctor.countDocuments({ status: 'approved' });
    const rejectedDocs = await Doctor.countDocuments({ status: 'rejected' });
    const totalPatients = await Patient.countDocuments({});
    const totalAppointments = await Appointment.countDocuments({});

    // Today's boundaries
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const todaysAppointments = await Appointment.countDocuments({
      date: { $gte: startOfToday, $lte: endOfToday }
    });

    // Total Revenue
    const revenueResult = await Appointment.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$feePaid' } } }
    ]);
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0;

    // Today's Revenue
    const todaysRevenueResult = await Appointment.aggregate([
      { 
        $match: { 
          date: { $gte: startOfToday, $lte: endOfToday },
          status: { $in: ['confirmed', 'completed'] } 
        } 
      },
      { $group: { _id: null, total: { $sum: '$feePaid' } } }
    ]);
    const todaysRevenue = todaysRevenueResult.length > 0 ? todaysRevenueResult[0].total : 0;

    // Monthly Growth (this month vs last month appointments)
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const appointmentsThisMonth = await Appointment.countDocuments({
      date: { $gte: startOfThisMonth }
    });

    const appointmentsLastMonth = await Appointment.countDocuments({
      date: { $gte: startOfLastMonth, $lte: endOfLastMonth }
    });

    let growthPercentage = 0;
    if (appointmentsLastMonth > 0) {
      growthPercentage = ((appointmentsThisMonth - appointmentsLastMonth) / appointmentsLastMonth) * 100;
    } else if (appointmentsThisMonth > 0) {
      growthPercentage = 100; // 100% growth if no previous month appointments
    }

    res.json({
      totalDoctors,
      pendingApps,
      approvedDocs,
      rejectedDocs,
      totalPatients,
      totalAppointments,
      todaysAppointments,
      totalRevenue,
      todaysRevenue,
      growth: growthPercentage.toFixed(1),
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching admin stats', error: error.message });
  }
});

// 2. Analytics Charts Aggregations
router.get('/charts', async (req, res) => {
  try {
    // A. Daily appointments (past 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyAppointments = await Appointment.aggregate([
      { $match: { date: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // B. Monthly appointments (past 12 months)
    const oneYearAgo = new Date();
    oneYearAgo.setMonth(oneYearAgo.getMonth() - 11);
    oneYearAgo.setDate(1);
    oneYearAgo.setHours(0, 0, 0, 0);

    const monthlyAppointments = await Appointment.aggregate([
      { $match: { date: { $gte: oneYearAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // C. Department-wise patient appointments
    const deptPatients = await Appointment.aggregate([
      {
        $lookup: {
          from: 'doctors',
          localField: 'doctorId',
          foreignField: '_id',
          as: 'doctor'
        }
      },
      { $unwind: '$doctor' },
      {
        $group: {
          _id: '$doctor.department',
          count: { $sum: 1 }
        }
      }
    ]);

    // D. Doctor-wise appointments
    const docAppointments = await Appointment.aggregate([
      {
        $lookup: {
          from: 'doctors',
          localField: 'doctorId',
          foreignField: '_id',
          as: 'doctor'
        }
      },
      { $unwind: '$doctor' },
      {
        $group: {
          _id: '$doctor.name',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // E. Revenue Trend (Monthly)
    const revenueTrend = await Appointment.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
          revenue: { $sum: "$feePaid" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // F. Completion & Cancellation Rates
    const totalApps = await Appointment.countDocuments({});
    const completedApps = await Appointment.countDocuments({ status: 'completed' });
    const cancelledApps = await Appointment.countDocuments({ status: 'cancelled' });

    const completionRate = totalApps > 0 ? ((completedApps / totalApps) * 100).toFixed(1) : 0;
    const cancellationRate = totalApps > 0 ? ((cancelledApps / totalApps) * 100).toFixed(1) : 0;

    // G. Patient Age Distribution
    const patients = await Patient.find({});
    const now = new Date();
    const ageGroups = { '0-18': 0, '19-35': 0, '36-50': 0, '51-65': 0, '66+': 0 };

    patients.forEach(p => {
      const age = now.getFullYear() - new Date(p.dob).getFullYear();
      if (age <= 18) ageGroups['0-18']++;
      else if (age <= 35) ageGroups['19-35']++;
      else if (age <= 50) ageGroups['36-50']++;
      else if (age <= 65) ageGroups['51-65']++;
      else ageGroups['66+']++;
    });

    const ageDistribution = Object.keys(ageGroups).map(key => ({
      name: key,
      value: ageGroups[key]
    }));

    // H. Gender distribution
    const patientGender = await Patient.aggregate([
      { $group: { _id: '$gender', count: { $sum: 1 } } }
    ]);

    // I. Blood Group Distribution
    const bloodGroups = await Patient.aggregate([
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } }
    ]);

    // J. Average consultation fee by department
    const avgFeeDept = await Doctor.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$department', avgFee: { $avg: '$consultationFee' } } }
    ]);

    // K. Revenue by doctor
    const revenueByDoctor = await Appointment.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      {
        $lookup: {
          from: 'doctors',
          localField: 'doctorId',
          foreignField: '_id',
          as: 'doctor'
        }
      },
      { $unwind: '$doctor' },
      {
        $group: {
          _id: '$doctor.name',
          revenue: { $sum: '$feePaid' }
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      dailyAppointments,
      monthlyAppointments,
      departmentPatients: deptPatients.map(d => ({ name: d._id, count: d.count })),
      doctorAppointments: docAppointments.map(d => ({ name: d._id, count: d.count })),
      revenueTrend: revenueTrend.map(r => ({ date: r._id, revenue: r.revenue })),
      rates: { completionRate, cancellationRate },
      ageDistribution,
      genderDistribution: patientGender.map(g => ({ name: g._id, value: g.count })),
      bloodGroups: bloodGroups.map(b => ({ name: b._id, value: b.count })),
      avgFeeByDept: avgFeeDept.map(a => ({ name: a._id, fee: Math.round(a.avgFee) })),
      revenueByDoctor: revenueByDoctor.map(r => ({ name: r._id, revenue: r.revenue }))
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching analytics charts data', error: error.message });
  }
});

// 3. View All Doctor Applications (and approved/rejected lists)
router.get('/applications', async (req, res) => {
  try {
    const doctors = await Doctor.find({}).sort({ createdAt: -1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching doctor list', error: error.message });
  }
});

// 4. Update Doctor Status (Approve / Reject / Suspend / Reactivate / Request Info)
router.put('/applications/:id/status', async (req, res) => {
  try {
    const { status, note } = req.body; // status = approved | rejected | pending (for requesting info)
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor application not found' });
    }

    doctor.status = status;
    await doctor.save();

    let titleText = 'Application Status Updated';
    let messageText = `Your application status has been updated to ${status}.`;

    if (status === 'pending' && note) {
      titleText = 'Information Requested';
      messageText = `The Admin requested additional details: "${note}"`;
    }

    // Create notification for the doctor
    await Notification.create({
      userId: doctor._id,
      userModel: 'Doctor',
      title: titleText,
      message: messageText,
    });

    res.json({ message: `Doctor application status updated to ${status} successfully!`, doctor });
  } catch (error) {
    res.status(500).json({ message: 'Error updating doctor application status', error: error.message });
  }
});

// 5. Suspend Approved Doctor
router.put('/doctors/:id/suspend', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    doctor.status = 'suspended';
    await doctor.save();

    await Notification.create({
      userId: doctor._id,
      userModel: 'Doctor',
      title: 'Account Suspended',
      message: 'Your account has been suspended by the administrator. Contact support for assistance.',
    });

    res.json({ message: 'Doctor account suspended successfully', doctor });
  } catch (error) {
    res.status(500).json({ message: 'Error suspending doctor', error: error.message });
  }
});

// 6. Reactivate Suspended Doctor
router.put('/doctors/:id/reactivate', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    doctor.status = 'approved';
    await doctor.save();

    await Notification.create({
      userId: doctor._id,
      userModel: 'Doctor',
      title: 'Account Reactivated',
      message: 'Your account has been reactivated. You can now login and receive appointments.',
    });

    res.json({ message: 'Doctor account reactivated successfully', doctor });
  } catch (error) {
    res.status(500).json({ message: 'Error reactivating doctor', error: error.message });
  }
});

module.exports = router;
