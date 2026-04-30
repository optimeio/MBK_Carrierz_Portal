const mongoose = require('mongoose');
const College = require('./models/College');
require('dotenv').config();

const updateCollegeGeo = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const collegeId = '692984302951817a9afaeac2';
        const college = await College.findById(collegeId);

        if (!college) {
            console.log('College not found');
            return;
        }

        // Set coordinates close to 28.7041, 77.1025
        college.latitude = 28.7041;
        college.longitude = 77.1025;
        await college.save();

        console.log('College coordinates updated:', college.latitude, college.longitude);
        process.exit(0);
    } catch (error) {
        console.error('Error updating college:', error);
        process.exit(1);
    }
};

updateCollegeGeo();
