const mongoose = require('mongoose');
const { Schedule } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const checkSchedules = async () => {
    await connectDB();
    const collegeId = '692a6ab01a72a6f4f3d50b78'; // The second duplicate
    const schedules = await Schedule.find({ collegeId });
    console.log(`Schedules found for college ${collegeId}: ${schedules.length}`);
    process.exit();
};

checkSchedules();
