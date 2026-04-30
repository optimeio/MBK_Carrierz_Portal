const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    role: String,
    accountStatus: String,
    phoneNumber: String,
    firebaseUid: String
}, { strict: false });

const User = mongoose.model('User', UserSchema);

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const users = await User.find({});
        console.log('--- USERS IN DB ---');
        users.forEach(u => {
            console.log(`Email: ${u.email} | Role: ${u.role} | Status: ${u.accountStatus} | Phone: ${u.phoneNumber || 'N/A'}`);
        });
        console.log('-------------------');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

checkUsers();
