const mongoose = require('mongoose');
const { User } = require('./models');
const connectDB = require('./config/database');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function activateUser(email) {
    try {
        await connectDB();

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`❌ User not found: ${email}`);
            // List all users to see what's there
            const users = await User.find({}, 'email role accountStatus');
            console.log('Available users:', users);
            process.exit(1);
        }

        console.log(`Found user: ${user.email} (Status: ${user.accountStatus})`);

        user.accountStatus = 'active';
        user.isActive = true;
        await user.save();

        console.log(`✅ User ${user.email} activated successfully!`);
    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit(0);
    }
}

// Default to smgroups@gmail.com or passed arg
const targetEmail = process.argv[2] || 'smgroups@gmail.com';
activateUser(targetEmail);
