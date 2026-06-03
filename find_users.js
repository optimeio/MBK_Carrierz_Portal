const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./M-server/models/User');

const findUsers = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error("MONGO_URI not found in env");
            process.exit(1);
        }
        console.log("Connecting to MongoDB...");
        await mongoose.connect(mongoUri);
        console.log("Connected successfully. Fetching all users from database...");
        
        const users = await User.find({}, 'name email role accountStatus emailVerified');
        console.log(`Total users found: ${users.length}`);
        users.forEach((user, index) => {
            console.log(`${index + 1}. Name: ${user.name} | Email: ${user.email} | Role: ${user.role} | Status: ${user.accountStatus} | Verified: ${user.emailVerified}`);
        });
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

findUsers();
