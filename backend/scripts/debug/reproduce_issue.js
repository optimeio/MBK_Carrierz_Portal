const mongoose = require('mongoose');
const { College, Course, Company } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const reproduce = async () => {
    await connectDB();

    try {
        // 1. Find a company
        const company = await Company.findOne();
        if (!company) {
            console.log('No company found');
            return;
        }
        console.log('Using company:', company.name, company._id);

        // 2. Create a course for this company
        let course = await Course.create({
            title: 'Test Course ' + Date.now(),
            companyId: company._id,
            colleges: []
        });
        console.log('Created course:', course.title, course._id);

        // 3. Create a college linked to this course (simulating frontend payload)
        const collegePayload = {
            name: 'Test College ' + Date.now(),
            companyId: company._id,
            courseId: course._id, // This is what frontend sends
            zone: 'North',
            city: 'Test City'
        };

        console.log('Creating college with payload:', collegePayload);

        // Simulate the API logic manually
        const college = await College.create(collegePayload);
        console.log('Created college:', college.name, college._id);

        // Simulate backend linking logic
        if (collegePayload.courseId) {
            const courseToUpdate = await Course.findById(collegePayload.courseId);
            if (courseToUpdate) {
                const isLinked = courseToUpdate.colleges.some(id => id.toString() === college._id.toString());
                if (!isLinked) {
                    courseToUpdate.colleges.push(college._id);
                    await courseToUpdate.save();
                    console.log('Linked college to course');
                } else {
                    console.log('College already linked');
                }
            }
        }

        // 4. Verify linking
        const updatedCourse = await Course.findById(course._id).populate('colleges');
        console.log('Updated course colleges:', updatedCourse.colleges.map(c => c.name));

        if (updatedCourse.colleges.length > 0) {
            console.log('SUCCESS: College is linked to course');
        } else {
            console.log('FAILURE: College is NOT linked to course');
        }

        // Cleanup
        await College.deleteOne({ _id: college._id });
        await Course.deleteOne({ _id: course._id });

    } catch (error) {
        console.error('Error:', error);
    } finally {
        mongoose.connection.close();
    }
};

reproduce();
