const mongoose = require('mongoose');
require('dotenv').config();
const { Schedule, Trainer, College } = require('./models');

const findSchedule = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const schedule = await Schedule.findOne({ status: 'Scheduled' })
            .populate('trainerId')
            .populate('collegeId')
            .populate('courseId');

        if (schedule) {
            console.log('Found Schedule:');
            console.log('ID:', schedule._id);
            console.log('Trainer ID:', schedule.trainerId?._id);
            console.log('College ID:', schedule.collegeId?._id);
            console.log('Course ID:', schedule.courseId?._id);
            console.log('Day Number:', schedule.dayNumber);
        } else {
            console.log('No Scheduled session found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

findSchedule();
