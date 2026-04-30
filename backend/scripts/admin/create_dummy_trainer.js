const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

// Login credentials for Super Admin
const CREDENTIALS = {
    email: 'user@gmail.com',
    password: 'password'
};

async function createTrainer() {
    try {
        console.log('1. Logging in as Super Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, CREDENTIALS);
        const token = loginRes.data.token;
        console.log('✅ Login successful.');

        const headers = { Authorization: `Bearer ${token}` };

        console.log('\n2. Creating dummy trainer...');
        const trainerRes = await axios.post(`${API_URL}/trainers`, {
            name: 'Test Trainer',
            email: `trainer.${Date.now()}@test.com`,
            password: 'password123',
            phone: '9876543210',
            specialization: 'React Development'
        }, { headers });

        const trainerId = trainerRes.data.trainer?._id || trainerRes.data._id;
        console.log(`✅ Trainer created successfully: ${trainerId}`);
        console.log('You can now verify the Trainer List and Profile Modal in the browser.');

    } catch (error) {
        console.error('❌ Failed to create trainer:', error.response?.data || error.message);
    }
}

createTrainer();
