const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') }); // Load from backend/.env

// Adjust path to User model based on location backend/scripts/admin/
const User = require('../../models/User');

const removeDuplicate = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');

        const phone = '09488316728';
        console.log(`Searching for conflicting user with phone: ${phone}`);

        const user = await User.findOne({ phoneNumber: phone });

        if (user) {
            console.log('FOUND CONFLICTING USER:');
            console.log(`ID: ${user._id}`);
            console.log(`Name: ${user.name}`);
            console.log(`Email: ${user.email}`);
            console.log(`Role: ${user.role}`);

            console.log('DELETING USER...');
            await User.deleteOne({ _id: user._id });
            console.log('User deleted successfully. Phone number is now free.');
        } else {
            console.log('No user found with this phone number. The duplicate error might be from a different source or already resolved.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

removeDuplicate();
