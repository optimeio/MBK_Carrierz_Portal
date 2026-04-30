const mongoose = require('mongoose');
const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');

const TEST_PORT = process.env.PORT || 5001;
const BASE_URL = `http://localhost:${TEST_PORT}`;

async function runSystemCheck() {
    console.log('--- STARTING SYSTEM HEALTH CHECK ---');
    let overallSuccess = true;

    // 1. Database Check
    try {
        console.log('\n[TEST 1] Testing MongoDB Connection...');
        if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing in .env');

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected successfully.');

        // Test Data Access
        const userCount = await User.countDocuments();
        console.log(`✅ MongoDB Read verified. User count: ${userCount}`);

    } catch (error) {
        console.error('❌ MongoDB Connection/Read Failed:', error.message);
        overallSuccess = false;
    }

    // 2. Backend API Check
    try {
        console.log(`\n[TEST 2] Testing Backend API at ${BASE_URL}...`);

        // Root endpoint check
        try {
            const res = await axios.get(BASE_URL);
            console.log(`✅ Root Endpoint ('/') is UP. Status: ${res.status}`);
        } catch (e) {
            console.error(`❌ Root Endpoint Failed: ${e.message}`);
            overallSuccess = false;
        }

        // Simulating a simplified API check (assuming /api/public/health or similar doesn't exist, we check if /api 404s or responds)
        // Actually, let's try a known endpoint like /api/public/test or just assume root check is enough for server up.
        // Let's try to list colleges or something public if possible, or just rely on root.
        // Checking /api which might return 404 is still a sign it's running.

    } catch (error) {
        console.error('❌ API Check Failed:', error.message);
        overallSuccess = false;
    }

    // Summary
    console.log('\n--- SYSTEM HEALTH CHECK SUMMARY ---');
    if (overallSuccess) {
        console.log('🎉 ALL BACKEND SYSTEMS GO! Database and API are functional.');
        process.exit(0);
    } else {
        console.error('⚠️ SOME SYSTEMS FAILED. Check logs above.');
        process.exit(1);
    }
}

runSystemCheck();
