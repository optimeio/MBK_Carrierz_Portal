const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedTrainer = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const email = 'verified.trainer@test.com';
        const password = 'newpassword123';

        // Check if user exists
        let user = await User.findOne({ email });

        if (user) {
            console.log('User already exists. Updating password...');
            user.password = password; // Pre-save hook will hash it
            user.role = 'Trainer';
            user.emailVerified = true;
            user.isActive = true;
            await user.save();
            console.log('User updated successfully');
        } else {
            console.log('Creating new Trainer user...');
            user = await User.create({
                name: 'Verified Trainer',
                email,
                password, // Pre-save hook will hash it
                role: 'Trainer',
                emailVerified: true,
                isActive: true
            });
            console.log('User created successfully');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error seeding trainer:', error);
        process.exit(1);
    }
};

seedTrainer();
