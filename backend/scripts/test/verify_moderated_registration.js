const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

const API_URL = 'http://localhost:5001/api';

async function verifyModeratedRegistration() {
    console.log('Starting Moderated Registration Verification...');

    try {
        // 1. Signup a new trainer
        const timestamp = Date.now();
        const trainerEmail = `pending-trainer-${timestamp}@test.com`;
        const trainerPassword = 'password123';

        console.log(`\n1. Signing up new trainer: ${trainerEmail}`);
        try {
            const signupRes = await axios.post(`${API_URL}/public/signup-trainer`, {
                name: 'Pending Trainer',
                email: trainerEmail,
                password: trainerPassword,
                phone: '1234567890'
            });
            console.log('✅ Signup successful:', signupRes.data.message);
        } catch (error) {
            console.error('❌ Signup failed:', error.response?.data || error.message);
            console.error('Full Error:', error);
            process.exit(1);
        }

        // 2. Seed & Login as Super Admin
        console.log('\n2. Seeding & Logging in as Super Admin...');
        let superAdminToken;
        try {
            // Connect to DB if not connected (axios doesn't connect, need mongoose)
            if (mongoose.connection.readyState === 0) {
                await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/antigravity');
            }

            const User = require('../models/User');
            const bcrypt = require('bcryptjs');

            const adminEmail = `superadmin-${timestamp}@test.com`;
            const adminPassword = 'password123';
            // const hashedPassword = await bcrypt.hash(adminPassword, 10); // Removed manual hashing

            await User.create({
                name: 'Test Super Admin',
                email: adminEmail,
                password: adminPassword, // Pass plain password
                role: 'SuperAdmin',
                isActive: true,
                emailVerified: true
            });
            console.log(`✅ Seeded Super Admin: ${adminEmail}`);

            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: adminEmail,
                password: adminPassword
            });
            superAdminToken = loginRes.data.accessToken;
            console.log('✅ Super Admin Logged in');
        } catch (error) {
            console.error('❌ Super Admin Setup/Login failed:', error.response?.data || error.message);
            process.exit(1);
        }

        // 3. Fetch Pending Users
        console.log('\n3. Fetching Pending Users...');
        let trainerId;
        try {
            const pendingRes = await axios.get(`${API_URL}/users/pending`, {
                headers: { Authorization: `Bearer ${superAdminToken}` }
            });
            const pendingUsers = pendingRes.data.users;
            const foundUser = pendingUsers.find(u => u.email === trainerEmail);

            if (foundUser) {
                console.log('✅ Found pending trainer in list');
                trainerId = foundUser._id;
            } else {
                console.error('❌ Pending trainer NOT found in list');
                console.log('List:', pendingUsers);
                process.exit(1);
            }
        } catch (error) {
            console.error('❌ Fetch pending failed:', error.response?.data || error.message);
            process.exit(1);
        }

        // 4. Verify Trainer Login (Should be Pending)
        console.log('\n4. Verifying Trainer Login Status (Pre-Approval)...');
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: trainerEmail,
                password: trainerPassword
            });
            if (loginRes.data.user.accountStatus === 'pending') {
                console.log('✅ Login successful but accountStatus is PENDING (Correct)');
            } else {
                console.error(`❌ Expected accountStatus 'pending', got '${loginRes.data.user.accountStatus}'`);
            }
        } catch (error) {
            console.error('❌ Trainer login failed unexpectedly:', error.response?.data || error.message);
        }

        // 5. Approve Trainer
        console.log(`\n5. Approving Trainer ID: ${trainerId}...`);
        try {
            await axios.put(`${API_URL}/users/${trainerId}/approve`, {}, {
                headers: { Authorization: `Bearer ${superAdminToken}` }
            });
            console.log('✅ Trainer Approved');
        } catch (error) {
            console.error('❌ Approval failed:', error.response?.data || error.message);
            process.exit(1);
        }

        // 6. Verify Trainer Login (Should be Active)
        console.log('\n6. Verifying Trainer Login Status (Post-Approval)...');
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: trainerEmail,
                password: trainerPassword
            });
            if (loginRes.data.user.accountStatus === 'active') {
                console.log('✅ Login successful and accountStatus is ACTIVE');
            } else {
                console.error(`❌ Expected accountStatus 'active', got '${loginRes.data.user.accountStatus}'`);
            }
        } catch (error) {
            console.error('❌ Trainer login failed:', error.response?.data || error.message);
        }

    } catch (error) {
        console.error('Unexpected error:', error);
    }
}

verifyModeratedRegistration();
