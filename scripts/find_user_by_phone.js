const mongoose = require('mongoose');
const User = require('../backend/models/User');
require('dotenv').config({ path: 'backend/.env' });

const findUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const phone = '09488316728';
        console.log(`Searching for user with phone: ${phone}`);

        const user = await User.findOne({ phoneNumber: phone });

        if (user) {
            console.log('FOUND CONFLICTING USER:');
            console.log('ID:', user._id);
            console.log('Name:', user.name);
            console.log('Email:', user.email);
            console.log('Role:', user.role);
        } else {
            console.log('No user found with this phone number. Weird.');
        }

        process.exit();
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

findUser();
