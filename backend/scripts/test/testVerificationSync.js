const axios = require('axios');
const mongoose = require('mongoose');
const { Attendance } = require('./models');
require('dotenv').config();

const testSync = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Create a dummy attendance record
        const attendance = await Attendance.create({
            trainerId: new mongoose.Types.ObjectId(), // Dummy ID
            date: new Date(),
            status: 'Absent',
            verificationStatus: 'pending',
            checkInTime: '09:00'
        });

        console.log(`Created dummy attendance: ${attendance._id}`);
        console.log(`Initial Status: ${attendance.status}`);
        console.log(`Initial Verification: ${attendance.verificationStatus}`);

        // 2. Call Verify API (Approve)
        console.log('Calling Verify API (Approve)...');
        try {
            const response = await axios.put(`http://localhost:5001/api/attendance/${attendance._id}/verify`, {
                status: 'approved',
                approvedBy: 'Test Script'
            });
            console.log('API Response Success:', response.data.success);
        } catch (err) {
            console.error('API Call Failed:', err.response?.data || err.message);
        }

        // 3. Check status again
        const updatedAttendance = await Attendance.findById(attendance._id);
        console.log(`New Status: ${updatedAttendance.status}`);
        console.log(`New Verification: ${updatedAttendance.verificationStatus}`);

        if (updatedAttendance.status === 'Present') {
            console.log('SUCCESS: Status updated to Present');
        } else {
            console.log('FAILURE: Status did NOT update to Present');
        }

        // Cleanup
        await Attendance.findByIdAndDelete(attendance._id);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

testSync();
