const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/database');

const createDemoSpoc = async () => {
    try {
        await connectDB();

        // Wait for connection
        if (mongoose.connection.readyState !== 1) {
            console.log("Waiting for connection...");
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        const email = 'demo@spoc.com';
        const password = 'password123'; // PLAIN TEXT - let model hash it
        const mobile = '8888888888';

        console.log(`Checking for existing user: ${email}`);

        // Clean up existing
        await User.deleteOne({ email });
        await User.deleteOne({ phoneNumber: mobile });
        await User.deleteOne({ phone: mobile });

        await User.create({
            name: 'Demo SPOC Admin',
            email,
            password: password, // Pass plain text, pre-save hook will hash it
            phoneNumber: mobile,
            phone: mobile,
            role: 'SPOCAdmin',
            accountStatus: 'active',
            emailVerified: true,
            isActive: true,
            profileCompletedOnce: true
        });

        console.log('------------------------------------------------');
        console.log('✅ DEMO SPOC ADMIN RE-CREATED (FIXED PASSWORD)');
        console.log('Email:    ' + email);
        console.log('Password: ' + password);
        console.log('------------------------------------------------');

        process.exit(0);
    } catch (error) {
        console.error('Error creating user:', error);
        process.exit(1);
    }
};

createDemoSpoc();
