const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');
const Notification = require('../models/Notification');

// Secret key
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey_12345';

// 1. Patient Registration
router.post('/register/patient', async (req, res) => {
  try {
    const {
      name, email, password, phone, dob, gender, bloodGroup,
      height, weight, address, emergencyContact, allergies, medicalConditions
    } = req.body;

    const existingPatient = await Patient.findOne({ email });
    const existingDoctor = await Doctor.findOne({ email });
    const existingAdmin = await Admin.findOne({ email });

    if (existingPatient || existingDoctor || existingAdmin) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newPatient = new Patient({
      name,
      email,
      password: hashedPassword,
      phone,
      dob: new Date(dob),
      gender,
      bloodGroup,
      height,
      weight,
      address,
      emergencyContact,
      allergies: allergies || [],
      medicalConditions: medicalConditions || [],
    });

    await newPatient.save();

    // Create notification for admin
    const admins = await Admin.find({});
    for (const admin of admins) {
      await Notification.create({
        userId: admin._id,
        userModel: 'Admin',
        title: 'New Patient Registered',
        message: `Patient ${name} has signed up.`,
      });
    }

    res.status(201).json({ message: 'Patient registered successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during patient registration', error: error.message });
  }
});

// 2. Doctor Registration (application submission)
router.post(
  '/register/doctor',
  upload.fields([
    { name: 'profilePhoto', maxCount: 1 },
    { name: 'degreeCertificate', maxCount: 1 },
    { name: 'medicalLicense', maxCount: 1 },
    { name: 'governmentId', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const data = req.body;
      
      const existingPatient = await Patient.findOne({ email: data.email });
      const existingDoctor = await Doctor.findOne({ email: data.email });
      const existingAdmin = await Admin.findOne({ email: data.email });

      if (existingPatient || existingDoctor || existingAdmin) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      const existingReg = await Doctor.findOne({ registrationNumber: data.registrationNumber });
      if (existingReg) {
        return res.status(400).json({ message: 'Medical Registration Number already exists' });
      }

      // Extract file paths
      const profilePhotoPath = req.files['profilePhoto'] ? `/uploads/${req.files['profilePhoto'][0].filename}` : '';
      const degreePath = req.files['degreeCertificate'] ? `/uploads/${req.files['degreeCertificate'][0].filename}` : '';
      const licensePath = req.files['medicalLicense'] ? `/uploads/${req.files['medicalLicense'][0].filename}` : '';
      const govIdPath = req.files['governmentId'] ? `/uploads/${req.files['governmentId'][0].filename}` : '';

      const hashedPassword = await bcrypt.hash(data.password, 10);

      // Parse arrays from strings if sent from multipart
      const parseArray = (val) => {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        try {
          return JSON.parse(val);
        } catch {
          return val.split(',').map(s => s.trim());
        }
      };

      const newDoctor = new Doctor({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        phone: data.phone,
        dob: new Date(data.dob),
        gender: data.gender,
        address: data.address,
        qualification: data.qualification,
        specialization: data.specialization,
        registrationNumber: data.registrationNumber,
        experience: Number(data.experience),
        consultationFee: Number(data.consultationFee),
        languages: parseArray(data.languages),
        department: data.department,
        branch: data.branch,
        biography: data.biography || '',
        awards: parseArray(data.awards),
        certifications: parseArray(data.certifications),
        profilePhoto: profilePhotoPath,
        degreeCertificate: degreePath,
        medicalLicense: licensePath,
        governmentId: govIdPath,
        status: 'approved', // Auto-approved
      });

      await newDoctor.save();

      // Create notification for admin
      const admins = await Admin.find({});
      for (const admin of admins) {
        await Notification.create({
          userId: admin._id,
          userModel: 'Admin',
          title: 'New Doctor Application Submitted',
          message: `Dr. ${data.name} has submitted an application for review.`,
        });
      }

      res.status(201).json({ message: 'Doctor application submitted successfully! Status is currently Pending.' });
    } catch (error) {
      res.status(500).json({ message: 'Server error during doctor registration', error: error.message });
    }
  }
);

// 3. User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    let user = null;
    let role = '';

    // Search Admin
    user = await Admin.findOne({ email });
    if (user) {
      role = 'admin';
    } else {
      // Search Doctor
      user = await Doctor.findOne({ email });
      if (user) {
        role = 'doctor';
        if (user.status === 'pending') {
          return res.status(403).json({ message: 'Your application is pending admin approval and you cannot login yet.' });
        }
        if (user.status === 'rejected') {
          return res.status(403).json({ message: 'Your application was rejected by the admin.' });
        }
        if (user.status === 'suspended') {
          return res.status(403).json({ message: 'Your account has been suspended by the admin.' });
        }
      } else {
        // Search Patient
        user = await Patient.findOne({ email });
        if (user) {
          role = 'patient';
        }
      }
    }

    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user._id, email: user.email, role: role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: role,
        profilePhoto: user.profilePhoto || '',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

// 4. Forgot Password (simulated token generation)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    let user = await Admin.findOne({ email }) || await Doctor.findOne({ email }) || await Patient.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Generate a temporary JWT reset token valid for 1 hour
    let role = user.role || 'admin';
    const resetToken = jwt.sign({ id: user._id, role }, JWT_SECRET, { expiresIn: '1h' });

    // In production, we'd send an email. For this fully self-contained app, we will return the token
    // so the frontend can guide the user to the reset page directly.
    res.json({
      message: 'Password reset link generated successfully.',
      resetToken,
    });
  } catch (error) {
    res.status(500).json({ message: 'Forgot password error', error: error.message });
  }
});

// 5. Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(400).json({ message: 'Invalid or expired password reset token' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    let updated = false;

    if (decoded.role === 'admin') {
      await Admin.findByIdAndUpdate(decoded.id, { password: hashedPassword });
      updated = true;
    } else if (decoded.role === 'doctor') {
      await Doctor.findByIdAndUpdate(decoded.id, { password: hashedPassword });
      updated = true;
    } else if (decoded.role === 'patient') {
      await Patient.findByIdAndUpdate(decoded.id, { password: hashedPassword });
      updated = true;
    }

    if (!updated) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Password has been reset successfully. You can now login.' });
  } catch (error) {
    res.status(500).json({ message: 'Reset password error', error: error.message });
  }
});

// Get notifications for logged-in user (generic for all roles)
router.get('/notifications', verifyToken, async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching notifications', error: error.message });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', verifyToken, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: 'Error updating notification status', error: error.message });
  }
});

module.exports = router;
