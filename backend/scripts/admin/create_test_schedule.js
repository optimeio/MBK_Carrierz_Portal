const mongoose = require('mongoose');
require('dotenv').config();
const { Schedule } = require('./models');

const createSchedule = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const schedule = await Schedule.create({
            trainerId: '6929a92f75b60af882690359',
            collegeId: '692984302951817a9afaeac2',
            courseId: '692a6aa91a72a6f4f3d50b6e',
            dayNumber: 1,
            scheduledDate: new Date(),
            startTime: '09:00',
            endTime: '17:00',
            status: 'scheduled',
            attendanceStatus: 'Pending'
        });

        console.log('Created Schedule:', schedule._id);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

createSchedule();
