const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const checkUser = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            console.error('MONGODB_URI is missing in .env');
            process.exit(1);
        }
        await mongoose.connect(uri);
        console.log('Connected to DB:', process.env.MONGODB_URI.split('@')[1]); // Masked

        // Create new test user
        const testEmail = 'testtrainer@example.com';
        let testUser = await User.findOne({ email: testEmail });

        if (testUser) {
            await User.deleteOne({ email: testEmail });
            console.log('Deleted existing test user');
        }

        // const hashedPassword = await bcrypt.hash('123456', 10); // Don't hash manually, model hook does it
        testUser = await User.create({
            name: 'Test Trainer',
            email: testEmail,
            password: '123456', // Plain text
            role: 'Trainer',
            emailVerified: true
        });

        // Create associated Trainer profile
        const Trainer = require('../models/Trainer');
        // Check if trainer exists
        const existingTrainer = await Trainer.findOne({ userId: testUser._id });
        if (existingTrainer) {
            await Trainer.deleteOne({ userId: testUser._id });
        }

        await Trainer.create({
            userId: testUser._id,
            email: testEmail,
            name: 'Test Trainer'
        });

        console.log('Created new test user:', testEmail);

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkUser();
