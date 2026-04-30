const mongoose = require('mongoose');
require('dotenv').config();
const { Attendance, Trainer, User, College } = require('./models');

const verifyReferences = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const attendance = await Attendance.findOne().sort({ createdAt: -1 });

        if (!attendance) {
            console.log('No attendance found.');
            return;
        }

        console.log('Attendance ID:', attendance._id);
        console.log('Attendance TrainerID:', attendance.trainerId);
        console.log('Attendance CollegeID:', attendance.collegeId);

        // Check Trainer
        const trainer = await Trainer.findById(attendance.trainerId);
        if (trainer) {
            console.log('Trainer Found:', trainer._id);
            console.log('Trainer UserID:', trainer.userId);

            // Check User
            const user = await User.findById(trainer.userId);
            if (user) {
                console.log('User Found:', user.name, user.email);
            } else {
                console.log('User NOT Found for ID:', trainer.userId);
            }
        } else {
            console.log('Trainer NOT Found for ID:', attendance.trainerId);
        }

        // Check College
        const college = await College.findById(attendance.collegeId);
        if (college) {
            console.log('College Found:', college.name);
        } else {
            console.log('College NOT Found for ID:', attendance.collegeId);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

verifyReferences();
