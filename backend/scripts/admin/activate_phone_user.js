const mongoose = require('mongoose');
require('dotenv').config();

const UserSchema = new mongoose.Schema({
    email: String,
    phoneNumber: String,
    accountStatus: String,
    isActive: Boolean
}, { strict: false });

const User = mongoose.model('User', UserSchema);

async function activatePhoneUser() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const phone = '+919344856356';
        const user = await User.findOne({ phoneNumber: phone });

        if (user) {
            console.log(`Found user: ${user.email} | Phone: ${user.phoneNumber} | Status: ${user.accountStatus}`);
            user.accountStatus = 'active';
            user.isActive = true;
            await user.save();
            console.log(`✅ User activated successfully!`);
        } else {
            console.log(`❌ User with phone ${phone} not found`);
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
}

activatePhoneUser();
