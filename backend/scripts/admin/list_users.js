const mongoose = require('mongoose');
const { User } = require('./models');
const connectDB = require('./config/database');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function listUsers() {
    try {
        await connectDB();
        const users = await User.find({}, 'email role accountStatus isActive firebaseUid');
        console.log(JSON.stringify(users, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit(0);
    }
}

listUsers();
