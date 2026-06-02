const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import models
const User = require('./models/User');
const Room = require('./models/Room');
const Notice = require('./models/Notice');

const seedDatabase = async () => {
  try {
    // Connect to Hostel_management database
    await mongoose.connect('mongodb://localhost:27017/Hostel_management');
    console.log('📦 Connected to Hostel_management');

    // Clear existing data
    await User.deleteMany();
    await Room.deleteMany();
    await Notice.deleteMany();
    console.log('🗑️ Cleared existing data');

    // Create Admin User
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      name: 'Admin User',
      email: 'admin@hostel.com',
      password: adminPassword,
      rollNumber: 'ADMIN001',
      phone: '1234567890',
      role: 'admin',
      isActive: true
    });
    await admin.save();
    console.log('✅ Admin user created (email: admin@hostel.com, password: admin123)');

    // Create Sample Student
    const studentPassword = await bcrypt.hash('student123', 10);
    const student = new User({
      name: 'John Student',
      email: 'student@hostel.com',
      password: studentPassword,
      rollNumber: 'STU001',
      phone: '9876543210',
      role: 'student',
      isActive: true
    });
    await student.save();
    console.log('✅ Student user created (email: student@hostel.com, password: student123)');

    // Create Sample Rooms
    const rooms = [
      {
        roomNumber: '101',
        floor: 1,
        type: 'single',
        capacity: 1,
        currentOccupancy: 0,
        pricePerMonth: 5000,
        amenities: ['bed', 'study table', 'chair', 'cupboard', 'fan'],
        isAvailable: true,
        description: 'Single room with attached bathroom'
      },
      {
        roomNumber: '102',
        floor: 1,
        type: 'double',
        capacity: 2,
        currentOccupancy: 1,
        pricePerMonth: 8000,
        amenities: ['bed', 'study table', 'chair', 'cupboard', 'fan', 'attached bathroom'],
        isAvailable: true,
        description: 'Double sharing room with attached bathroom'
      },
      {
        roomNumber: '201',
        floor: 2,
        type: 'triple',
        capacity: 3,
        currentOccupancy: 0,
        pricePerMonth: 10000,
        amenities: ['bed', 'study table', 'chair', 'cupboard', 'fan'],
        isAvailable: true,
        description: 'Triple sharing room'
      },
      {
        roomNumber: '202',
        floor: 2,
        type: 'dorm',
        capacity: 6,
        currentOccupancy: 2,
        pricePerMonth: 12000,
        amenities: ['bed', 'cupboard', 'fan'],
        isAvailable: true,
        description: 'Dormitory style (6 beds)'
      },
      {
        roomNumber: '301',
        floor: 3,
        type: 'single',
        capacity: 1,
        currentOccupancy: 0,
        pricePerMonth: 6000,
        amenities: ['bed', 'study table', 'chair', 'cupboard', 'fan', 'ac'],
        isAvailable: true,
        description: 'Premium single room with AC'
      },
      {
        roomNumber: '302',
        floor: 3,
        type: 'double',
        capacity: 2,
        currentOccupancy: 0,
        pricePerMonth: 9000,
        amenities: ['bed', 'study table', 'chair', 'cupboard', 'fan', 'ac', 'attached bathroom'],
        isAvailable: true,
        description: 'Premium double room with AC'
      }
    ];

    const createdRooms = await Room.insertMany(rooms);
    console.log(`✅ ${createdRooms.length} rooms created`);

    // Create Sample Notices
    const notices = [
      {
        title: 'Welcome to Hostel',
        content: 'Welcome all students to the new semester. Please complete your registration by Friday.',
        postedBy: admin._id,
        postedByName: admin.name,
        priority: 'high',
        isActive: true
      },
      {
        title: 'Maintenance Work',
        content: 'Water supply will be suspended on Sunday from 10 AM to 2 PM for maintenance.',
        postedBy: admin._id,
        postedByName: admin.name,
        priority: 'medium',
        isActive: true
      },
      {
        title: 'Hostel Meeting',
        content: 'All students must attend the monthly hostel meeting on Monday at 7 PM in common room.',
        postedBy: admin._id,
        postedByName: admin.name,
        priority: 'urgent',
        isActive: true
      },
      {
        title: 'Mess Menu Change',
        content: 'New mess menu will be effective from next Monday. Please check the notice board.',
        postedBy: admin._id,
        postedByName: admin.name,
        priority: 'low',
        isActive: true
      }
    ];

    const createdNotices = await Notice.insertMany(notices);
    console.log(`✅ ${createdNotices.length} notices created`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Login Credentials:');
    console.log('   Admin:  admin@hostel.com / admin123');
    console.log('   Student: student@hostel.com / student123');
    console.log('\n🏠 Rooms added:');
    createdRooms.forEach(room => {
      console.log(`   Room ${room.roomNumber} - ${room.type} - ₹${room.pricePerMonth}/month`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
