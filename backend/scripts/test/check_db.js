const mongoose = require('mongoose');
require('dotenv').config();

const College = require('./models/College');
const Course = require('./models/Course');

async function checkDb() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const colleges = await College.find({});
        console.log(`Found ${colleges.length} colleges:`);
        colleges.forEach(c => {
            console.log(`- ID: ${c._id}, Name: ${c.name}, CourseId: ${c.courseId} (${typeof c.courseId})`);
        });

        const courses = await Course.find({});
        console.log(`\nFound ${courses.length} courses:`);
        courses.forEach(c => {
            console.log(`- ID: ${c._id}, Title: ${c.title}`);
        });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkDb();
