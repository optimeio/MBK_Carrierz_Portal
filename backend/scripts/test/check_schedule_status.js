const mongoose = require('mongoose');
const { Schedule } = require('./models');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const schedules = await Schedule.find({})
            .populate('collegeId', 'name')
            .populate('trainerId', 'name');

        console.log('Schedules:');
        schedules.forEach(s => {
            console.log(`ID: ${s._id}, College: ${s.collegeId?.name}, Status: ${s.status}, Date: ${s.scheduledDate}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
