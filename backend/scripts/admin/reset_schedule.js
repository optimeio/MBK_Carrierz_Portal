const mongoose = require('mongoose');
const { Schedule, Attendance } = require('./models');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const scheduleId = '692bb9b5e16a29c4e7f194f1';

        // Update Schedule status
        await Schedule.findByIdAndUpdate(scheduleId, { status: 'scheduled' });
        console.log('Schedule reset to scheduled');

        // Delete Attendance
        await Attendance.deleteMany({ scheduleId });
        console.log('Attendance records deleted');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
