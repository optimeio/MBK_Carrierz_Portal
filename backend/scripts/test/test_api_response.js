const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

const testApi = async () => {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com', // Default admin email from seedUser.js
            password: 'password'
        });
        const token = loginRes.data.token;
        console.log('Login successful. Token obtained.');

        // 2. Fetch Company Details
        console.log('Fetching company 9...');
        const companyRes = await axios.get(`${API_URL}/companies/9`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Company Response:', JSON.stringify(companyRes.data, null, 2));

        // 3. Fetch Courses
        console.log('Fetching courses for company 9...');
        const coursesRes = await axios.get(`${API_URL}/courses?companyId=9`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Courses Response:', JSON.stringify(coursesRes.data, null, 2));

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testApi();
