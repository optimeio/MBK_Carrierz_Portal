const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({
    email: String,
    role: String,
    accountStatus: String,
    isActive: Boolean
}, { strict: false });

const User = mongoose.model('User', UserSchema);

async function activateUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'sundarthesmgroups@gmail.com';
        const user = await User.findOne({ email });

        if (user) {
            console.log(`Found user: ${user.email} | Status: ${user.accountStatus}`);
            user.accountStatus = 'active';
            user.isActive = true;
            await user.save();
            console.log(`✅ User activated successfully!`);
        } else {
            console.log(`❌ User ${email} not found`);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

activateUser();
