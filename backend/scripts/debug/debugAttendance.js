const mongoose = require('mongoose');
const { Attendance } = require('./models');
require('dotenv').config();

const checkAttendance = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const records = await Attendance.find({}).sort({ createdAt: -1 }).limit(10);

        console.log('Recent Attendance Records:');
        records.forEach(r => {
            console.log(`ID: ${r._id}`);
            console.log(`  Date: ${r.date}`);
            console.log(`  CheckIn: ${r.checkInTime}`);
            console.log(`  CheckOut: ${r.checkOutTime}`);
            console.log(`  Status: ${r.status}`);
            console.log(`  Verification: ${r.verificationStatus}`);
            console.log('-------------------');
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkAttendance();
