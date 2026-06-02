import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment from root .env
dotenv.config({ path: join(__dirname, '.env') });
// Load environment from M-server .env
dotenv.config({ path: join(__dirname, 'M-server', '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/mbktech';

// Define User Schema directly
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Create User model
const User = mongoose.model('User', userSchema);

async function resetPassword() {
    try {
        console.log('📡 Connecting to MongoDB at:', MONGO_URI);
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
        });
        console.log('✅ Connected to MongoDB');

        const email = process.argv[2] || 'verified.trainer@test.com';
        const newPassword = process.argv[3] || 'password123';

        console.log(`🔍 Looking for user with email: ${email}`);
        const user = await User.findOne({ email });
        
        if (!user) {
            console.log('❌ User not found');
            return;
        }

        console.log(`👤 Found user: ${user.email}`);

        // Hash the new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();

        console.log(`✅ Password reset successfully for ${email}`);
        console.log(`📝 New password: ${newPassword}`);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
    }
}

resetPassword();
