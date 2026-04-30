const mongoose = require('mongoose');
const Attendance = require('./models/Attendance');
require('dotenv').config();

const checkAttendanceGeo = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const collegeId = '692984302951817a9afaeac2';
        const attendance = await Attendance.find({ collegeId });

        console.log('Attendance Records:', attendance.length);
        attendance.forEach(att => {
            console.log(`Day ${att.dayNumber}: GeoTag='${att.geoTag}'`);
        });

        process.exit(0);
    } catch (error) {
        console.error('Error checking attendance:', error);
        process.exit(1);
    }
};

checkAttendanceGeo();
