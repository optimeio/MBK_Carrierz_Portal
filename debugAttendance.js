const mongoose = require('mongoose');
const { Attendance } = require('./models');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const fs = require('fs');

const checkAttendance = async () => {
    let output = {};
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        const count = await Attendance.countDocuments();
        output.count = count;

        if (count > 0) {
            const records = await Attendance.find().limit(3).populate('trainerId', 'name').populate('collegeId', 'name');
            output.records = records;
        }

    } catch (error) {
        output.error = error.message;
        console.error('Error:', error);
    } finally {
        fs.writeFileSync('g:\\antigravity\\backend\\debug_output.json', JSON.stringify(output, null, 2), 'utf8');
        await mongoose.disconnect();
    }
};

checkAttendance();
