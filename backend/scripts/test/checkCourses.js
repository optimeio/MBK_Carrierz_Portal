const mongoose = require('mongoose');
const { Course } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const checkCourses = async () => {
    await connectDB();
    const courses = await Course.find({});
    console.log('--- Course List ---');
    const seen = {};
    courses.forEach(c => {
        if (seen[c.title]) {
            console.log(`DUPLICATE FOUND: ${c.title} (ID: ${c._id})`);
        } else {
            seen[c.title] = true;
        }
    });
    console.log(`Total Courses: ${courses.length}`);
    process.exit();
};

checkCourses();
