const axios = require('axios');
const mongoose = require('mongoose');
const User = require('../models/User');
const Trainer = require('../models/Trainer');
require('dotenv').config();

const API_URL = 'http://localhost:5001/api';

const testCacheBusting = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        // Find a trainer
        const trainer = await Trainer.findOne();
        if (!trainer) {
            console.log('No trainer found');
            process.exit(1);
        }
        console.log('Testing with Trainer ID:', trainer._id);

        // Login as Super Admin
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'superadmin@example.com',
            password: 'password123'
        });
        const token = loginRes.data.accessToken;

        // Request with cache busting
        const url = `${API_URL}/trainers/${trainer._id}?t=${new Date().getTime()}`;
        console.log('Requesting URL:', url);

        const res = await axios.get(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 200) {
            console.log('SUCCESS: API handled cache busting query string.');
        } else {
            console.log('FAILURE: API returned status', res.status);
        }

        process.exit(0);
    } catch (error) {
        console.error('Test Failed:', error.message);
        if (error.response) {
            console.error('Response Data:', error.response.data);
        }
        process.exit(1);
    }
};

testCacheBusting();
