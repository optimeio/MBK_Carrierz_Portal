const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

const verifyAutoDays = async () => {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'company@test.com', // Using Company Admin from seedFullData.js
            password: '1234'
        });
        const token = loginRes.data.token;
        console.log('Login successful.');

        // 2. Create College
        console.log('Creating Test College...');
        const collegeRes = await axios.post(`${API_URL}/colleges`, {
            name: `Auto Day Test College ${Date.now()}`,
            location: 'Test City',
            principalName: 'Test Principal',
            phone: '1234567890',
            email: 'test@college.com',
            zone: 'North',
            city: 'Delhi'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const collegeId = collegeRes.data.id;
        console.log(`College created with ID: ${collegeId}`);

        // 3. Verify Days (Schedules)
        console.log('Fetching college details to verify days...');
        const detailsRes = await axios.get(`${API_URL}/colleges/${collegeId}/details`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const days = detailsRes.data.days;
        console.log(`Found ${days.length} days for the college.`);

        if (days.length === 12) {
            console.log('SUCCESS: 12 Days were automatically created.');
        } else {
            console.error(`FAILURE: Expected 12 days, found ${days.length}.`);
        }

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

verifyAutoDays();
