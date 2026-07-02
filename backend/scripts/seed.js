require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hospital_management';

const seedAdmin = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clean existing admin with this email
    const email = 'admin@hospital.com';
    await Admin.deleteMany({ email });

    const hashedPassword = await bcrypt.hash('adminpassword', 10);
    const initialAdmin = new Admin({
      name: 'System Administrator',
      email,
      password: hashedPassword,
      role: 'admin',
    });

    await initialAdmin.save();
    console.log('----------------------------------------------------');
    console.log('Admin account successfully seeded!');
    console.log(`Email: ${email}`);
    console.log('Password: adminpassword');
    console.log('----------------------------------------------------');

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedAdmin();
