const mongoose = require('mongoose');
const { User } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/antigravity';

async function setupSuperAdmin() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const email = 'super.admin@test.com';
        const password = 'password123';

        // 1. Cleanup
        await User.deleteOne({ email });
        console.log('Cleaned up existing super admin.');

        // 2. Create Super Admin
        console.log('Creating Super Admin...');
        const user = await User.create({
            name: 'Test Super Admin',
            email: email,
            password: password, // Pre-save hook will hash
            role: 'SuperAdmin',
            emailVerified: true,
            accountStatus: 'active'
        });

        console.log(`Super Admin created: ${email} / ${password}`);
        console.log(`ID: ${user._id}`);

    } catch (error) {
        console.error('Setup Failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

setupSuperAdmin();
