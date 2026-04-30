const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const User = require('../../models/User');

const verifyTrainer = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);

        // Search by the phone number the user was trying to save
        const phone = '09488316728';
        console.log(`\nFetching user with Phone: ${phone}...`);

        const user = await User.findOne({ phoneNumber: phone });

        if (user) {
            console.log('\n✅ DATA PERSISTED SUCCESSFULLY:');
            console.log('--------------------------------');
            console.log(`ID:              ${user._id}`);
            console.log(`Name:            ${user.name}`);
            console.log(`Email:           ${user.email}`);
            console.log(`Phone:           ${user.phoneNumber}`);
            console.log(`City:            ${user.city}`);
            console.log(`Specialization:  ${user.specialization}`);
            console.log(`Role:            ${user.role}`);
            console.log(`Profile Done:    ${user.profileCompletedOnce}`);
            console.log(`Last Updated:    ${user.updatedAt}`);
            console.log('--------------------------------');
        } else {
            console.log('\n❌ USER NOT FOUND. Save might have failed or phone number is different.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyTrainer();
