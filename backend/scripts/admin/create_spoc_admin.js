const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const createSpocAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');

        const email = 'spoc@example.com';
        const password = 'password123';
        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if exists
        let user = await User.findOne({ email });
        if (user) {
            console.log('User already exists, updating role and password...');
            user.role = 'SPOCAdmin';
            user.password = hashedPassword;
            user.emailVerified = true;
            user.isActive = true;
            await user.save();
        } else {
            console.log('Creating new SPOC Admin...');
            user = await User.create({
                name: 'Test SPOC Admin',
                email,
                password: hashedPassword,
                role: 'SPOCAdmin',
                emailVerified: true,
                isActive: true
            });
        }

        console.log('SPOC Admin ready:');
        console.log('Email:', email);
        console.log('Password:', password);
        console.log('Role:', user.role);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

createSpocAdmin();
