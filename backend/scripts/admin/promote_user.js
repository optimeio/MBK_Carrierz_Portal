const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({
    email: String,
    role: String
}, { strict: false });

const User = mongoose.model('User', UserSchema);

async function promoteUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'sundarthesmgroups@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log(`Found user: ${user.email} | Current Role: ${user.role}`);
            user.role = 'SuperAdmin';
            await user.save();
            console.log(`✅ User promoted to SuperAdmin`);
        } else {
            console.log(`❌ User ${email} not found`);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

promoteUser();
