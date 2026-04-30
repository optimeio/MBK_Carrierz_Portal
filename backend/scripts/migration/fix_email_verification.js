const mongoose = require('mongoose');
const { User } = require('./models');
const connectDB = require('./config/database');

const fixVerification = async () => {
    try {
        await connectDB();
        console.log('✅ Database connected');

        const email = 'barthi904738@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`❌ User not found: ${email}`);
            process.exit(1);
        }

        console.log(`Found user: ${user.email}, Current Verified Status: ${user.emailVerified}`);

        user.emailVerified = true;
        await user.save();

        console.log(`✅ Successfully updated ${email} to emailVerified: true`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

fixVerification();
