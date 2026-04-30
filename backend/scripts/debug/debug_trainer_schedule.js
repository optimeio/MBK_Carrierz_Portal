const mongoose = require('mongoose');
const { User, Trainer, Schedule, College, Course } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const debugTrainerSchedule = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const email = 'cvncgncnc12@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`❌ User with email ${email} not found.`);
            process.exit(0);
        }

        console.log(`✅ User found: ${user.name} (${user._id})`);

        const trainer = await Trainer.findOne({ userId: user._id });
        if (!trainer) {
            console.log(`❌ Trainer profile not found for user ${user._id}`);
            process.exit(0);
        }

        console.log(`✅ Trainer profile found: ${trainer._id}`);

        // Check for schedules
        const schedules = await Schedule.find({ trainerId: trainer._id })
            .populate('collegeId', 'name')
            .populate('courseId', 'name');

        console.log(`\nFound ${schedules.length} schedules for this trainer.`);

        if (schedules.length > 0) {
            schedules.forEach(s => {
                console.log(`- Date: ${s.scheduledDate}, College: ${s.collegeId?.name}, Course: ${s.courseId?.name}, Status: ${s.status}`);
            });
        } else {
            console.log('⚠️ No schedules found in DB for this trainer ID.');
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

debugTrainerSchedule();
