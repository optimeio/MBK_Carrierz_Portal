const mongoose = require('mongoose');
const { Attendance } = require('./models');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const attendances = await Attendance.find({});
        console.log('Attendance Records:');
        attendances.forEach(a => {
            console.log(`ScheduleID: ${a.scheduleId}, CheckIn: ${a.checkInTime}, CheckOut: ${a.checkOutTime}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
