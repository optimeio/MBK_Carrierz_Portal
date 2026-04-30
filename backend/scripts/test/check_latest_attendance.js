const mongoose = require('mongoose');
require('dotenv').config();
const { Attendance } = require('./models');

const checkLatestAttendance = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const attendance = await Attendance.findOne().sort({ createdAt: -1 });

        if (attendance) {
            console.log('Latest Attendance Record:');
            console.log('ID:', attendance._id);
            console.log('Trainer:', attendance.trainerId);
            console.log('Latitude:', attendance.latitude);
            console.log('Longitude:', attendance.longitude);
            console.log('Verification Status:', attendance.verificationStatus);
            console.log('Students Present:', attendance.studentsPresent);
            console.log('Students Absent:', attendance.studentsAbsent);
            console.log('PDF URL:', attendance.attendancePdfUrl);
            console.log('Created At:', attendance.createdAt);
        } else {
            console.log('No attendance records found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkLatestAttendance();
