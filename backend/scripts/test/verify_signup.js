const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const verifyUser = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const user = await User.findOne({ email: 'test.user.4@example.com' });
        if (user) {
            console.log('✅ User found:', user.email);
            console.log('Role:', user.role);
        } else {
            console.log('❌ User not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyUser();
