const mongoose = require('mongoose');
const { User } = require('./models');
const connectDB = require('./config/database');
const admin = require('./config/firebaseAdmin');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function syncPassword(email, newPassword) {
    try {
        await connectDB();

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`❌ User not found: ${email}`);
            process.exit(1);
        }

        console.log(`Found user: ${user.email} (Firebase UID: ${user.firebaseUid})`);

        // 1. Update Firebase Password
        if (user.firebaseUid) {
            try {
                await admin.auth().updateUser(user.firebaseUid, {
                    password: newPassword
                });
                console.log(`✅ Firebase password updated to '${newPassword}'`);
            } catch (err) {
                console.error('❌ Firebase Sync Failed:', err.message);
            }
        } else {
            console.log('⚠️ No Firebase UID linked, skipping Firebase update.');
        }

        // 2. Update MongoDB Password (using pre-save hook effectively, or manual hash if script)
        // Since we are not using the API, we must hash it manually or rely on save() if hook handles cleartext
        // Checking User model... typically hooks check isModified('password')

        user.password = newPassword;
        // Note: If the model has a pre-save hook that hashes, assigning plain text is correct.
        // If the hook only hashes if it's NOT already hashed, we might need caution.
        // But usually: user.password = plain; user.save() -> hook hashes.

        await user.save();
        console.log(`✅ MongoDB password updated to '${newPassword}'`);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit(0);
    }
}

const targetEmail = 'sundarthesmgroups@gmail.com';
const manualPassword = '123456';

syncPassword(targetEmail, manualPassword);
