const mongoose = require('mongoose');
require('dotenv').config();
const { Schedule, User } = require('./models');
const jwt = require('jsonwebtoken');

const testDeleteSchedule = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find a schedule to delete
        const schedule = await Schedule.findOne({}).sort({ createdAt: -1 });

        if (!schedule) {
            console.log('No schedules found in database');
            process.exit(0);
        }

        console.log('Found schedule:', {
            id: schedule._id,
            dayNumber: schedule.dayNumber,
            subject: schedule.subject
        });

        // Find SPOC Admin user
        const spocUser = await User.findOne({ email: 'company@test.com' });
        if (!spocUser) {
            console.error('SPOC Admin user not found. Run seedFullData.js first.');
            process.exit(1);
        }

        // Generate token
        const token = jwt.sign(
            { id: spocUser._id, role: spocUser.role },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '1h' }
        );

        console.log('\nTest credentials:');
        console.log('Email: company@test.com');
        console.log('Password: 1234');
        console.log('Token generated:', token.substring(0, 20) + '...');

        console.log('\nTo test deletion in the browser:');
        console.log('1. Login as SPOC Admin (company@test.com / 1234)');
        console.log('2. Navigate to Trainer Analytics page');
        console.log('3. Click the trash icon next to a schedule');
        console.log('4. Check browser console for "Attempting to delete schedule with ID:"');
        console.log('5. Check backend terminal for "Delete schedule route hit for ID:"');

        console.log('\nSchedule ID to test with:', schedule._id.toString());

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

testDeleteSchedule();
