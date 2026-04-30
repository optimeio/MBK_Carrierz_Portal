const mongoose = require('mongoose');
const { User, Trainer } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/antigravity';

async function setupTrainer() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB:', mongoose.connection.host, mongoose.connection.name);

        const email = 'verified.trainer@test.com';
        const password = 'password123';

        // 1. Find existing user to get ID for cleanup
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            console.log('Found existing user. Cleaning up...');
            // Delete associated trainer profile
            await Trainer.deleteOne({ userId: existingUser._id });
            // Delete user
            await User.deleteOne({ _id: existingUser._id });
            console.log('Deleted existing user and trainer profile.');
        }

        // 2. Create new user
        console.log('Creating new user...');
        // Note: We pass plain password. The User model pre-save hook will hash it.
        const user = await User.create({
            name: 'Verified Trainer',
            email: email,
            password: password,
            role: 'Trainer',
            city: 'Test City',
            phoneNumber: '9999999999',
            emailVerified: true,
            accountStatus: 'active' // Ensure active
        });
        console.log('User created with ID:', user._id);
        console.log('Stored Password Hash:', user.password);

        const isMatch = await bcrypt.compare(password, user.password);
        console.log('Immediate Password Verification:', isMatch);

        // 3. Create trainer profile
        console.log('Creating trainer profile...');
        const trainer = await Trainer.create({
            userId: user._id,
            phone: '9999999999',
            specialization: 'Testing',
            verificationStatus: 'verified' // Ensure verified
        });
        console.log('Trainer profile created.');

        console.log(`Setup complete for ${email}`);

    } catch (error) {
        console.error('Setup Failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

setupTrainer();
