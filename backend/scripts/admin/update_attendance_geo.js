const mongoose = require('mongoose');
const Attendance = require('./models/Attendance');
require('dotenv').config();

const updateAttendanceGeo = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const collegeId = '692984302951817a9afaeac2';
        // Update all attendance records for this college to have a geoTag
        const result = await Attendance.updateMany(
            { collegeId },
            { $set: { latitude: 28.7041, longitude: 77.1025 } }
        );

        console.log('Updated Attendance Records:', result.modifiedCount);
        process.exit(0);
    } catch (error) {
        console.error('Error updating attendance:', error);
        process.exit(1);
    }
};

updateAttendanceGeo();
