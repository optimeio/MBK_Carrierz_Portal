const mongoose = require('mongoose');
require('dotenv').config();
const { Course } = require('./models');

const findCourse = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const course = await Course.findOne();
        if (course) {
            console.log('Course ID:', course._id);
            console.log('Name:', course.name);
        } else {
            console.log('No course found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

findCourse();
