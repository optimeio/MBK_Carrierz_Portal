const mongoose = require('mongoose');
const { User } = require('./models');
const connectDB = require('./config/database');

const checkUser = async () => {
    try {
        await connectDB();
        console.log('✅ Database connected');

        const emails = ['newtrainer@test.com', 'newtrainer2@test.com'];
        const users = await User.find({ email: { $in: emails } });

        users.forEach(user => {
            console.log(`User: ${user.email}, Verified: ${user.emailVerified}, Role: ${user.role}`);
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

checkUser();
