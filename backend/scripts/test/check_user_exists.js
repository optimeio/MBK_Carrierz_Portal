const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const checkUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/antigravity');
        console.log('Connected to MongoDB');

        const email = 'asdgbcfi@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log('User found:', user);
        } else {
            console.log('User not found:', email);
        }

        // Also list all users to see what we have
        const allUsers = await User.find({}, 'email role');
        console.log('All users:', allUsers);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkUser();
