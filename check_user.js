const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/database');
const bcrypt = require('bcryptjs');

const checkUser = async () => {
    try {
        await connectDB();

        console.log("Searching for demo@spoc.com...");
        const user = await User.findOne({ email: 'demo@spoc.com' });

        if (!user) {
            console.log("❌ User NOT FOUND");
        } else {
            console.log("✅ User FOUND");
            console.log("Role:", user.role);
            console.log("Status:", user.accountStatus);
            console.log("Email Verified:", user.emailVerified);
            console.log("Is Active:", user.isActive);
            console.log("Password Hash:", user.password ? "Present" : "Missing");

            // Test password manually
            const isMatch = await bcrypt.compare('password123', user.password);
            console.log("Password 'password123' match:", isMatch ? "YES" : "NO");
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkUser();
