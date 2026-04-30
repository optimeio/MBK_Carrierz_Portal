const mongoose = require('mongoose');
require('dotenv').config();
const { College } = require('./models');

const checkCollegeGeo = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const college = await College.findById('692984302951817a9afaeac2');

        if (college) {
            console.log('College:', college.name);
            console.log('Latitude:', college.latitude);
            console.log('Longitude:', college.longitude);
            console.log('Location String:', college.location);
        } else {
            console.log('College not found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkCollegeGeo();
