const mongoose = require('mongoose');
require('dotenv').config();
const { User } = require('./models');

const resetPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'asdgbcfi@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log('User not found');
            return;
        }

        console.log(`Resetting password for ${user.name} (${user.email})`);
        user.password = '2025'; // The pre-save hook should hash this
        await user.save();

        console.log('Password reset successfully');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

resetPassword();
