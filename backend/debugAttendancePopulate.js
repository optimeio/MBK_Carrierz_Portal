const mongoose = require('mongoose');
const { Attendance, Trainer, User, College, Schedule } = require('./models');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const checkPopulate = async () => {
    let output = {};
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // Exact query from attendanceRoutes.js
        const attendance = await Attendance.find({})
            .populate({
                path: 'trainerId',
                populate: { path: 'userId', select: 'name email' }
            })
            .populate({
                path: 'collegeId',
                select: 'name latitude longitude companyId',
                populate: { path: 'companyId', select: 'name' }
            })
            .populate({
                path: 'scheduleId',
                populate: { path: 'courseId', select: 'name' }
            })
            .sort({ createdAt: -1 });

        output.count = attendance.length;
        output.sample = attendance.slice(0, 2);

    } catch (error) {
        output.error = error.message;
        output.stack = error.stack;
    } finally {
        fs.writeFileSync('g:\\antigravity\\backend\\debug_populate.json', JSON.stringify(output, null, 2), 'utf8');
        await mongoose.disconnect();
    }
};

checkPopulate();
