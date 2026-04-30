const mongoose = require('mongoose');
const { User } = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/antigravity';

async function resetPassword() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB');

        const email = 'verified.trainer@test.com';
        const newPassword = 'password123';

        const user = await User.findOne({ email });
        if (!user) {
            console.log('User not found');
            return;
        }

        // Manually hash to be sure
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        console.log(`Password reset for ${email} to ${newPassword}`);
    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
}

resetPassword();
