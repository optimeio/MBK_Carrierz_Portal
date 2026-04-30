const mongoose = require('mongoose');
require('dotenv').config();
const { Attendance } = require('./models');

const testVerifyEndpoint = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find a pending attendance
        const attendance = await Attendance.findOne({ verificationStatus: 'pending' }).sort({ createdAt: -1 });

        if (!attendance) {
            console.log('No pending attendance found');
            process.exit(0);
        }

        console.log('Found pending attendance:');
        console.log('ID:', attendance._id.toString());
        console.log('Trainer:', attendance.trainerId);
        console.log('College:', attendance.collegeId);
        console.log('Status:', attendance.verificationStatus);

        console.log('\nTo test in browser:');
        console.log('1. Open browser console');
        console.log('2. Go to Attendance Verification page');
        console.log('3. Click Approve or Reject');
        console.log('4. Check for errors');

        console.log('\nOr test with curl:');
        console.log(`curl -X PUT http://localhost:5001/api/attendance/${attendance._id}/verify -H "Content-Type: application/json" -d "{\\"status\\":\\"approved\\", \\"comment\\":\\"\\"}"`)
            ;

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

testVerifyEndpoint();
