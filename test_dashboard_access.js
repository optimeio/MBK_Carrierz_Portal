const axios = require('axios');

const API_URL = 'http://127.0.0.1:5001/api';
const EMAIL = 'verified.trainer@test.com';
const PASSWORD = 'password123';

async function testDashboardAccess() {
    console.log('Starting Dashboard Access Test...');
    try {
        // 1. Login to get token
        console.log(`Logging in as ${EMAIL}...`);
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });

        const { accessToken } = loginResponse.data;
        if (!accessToken) {
            console.error('FAILED: Login successful but no token received.');
            process.exit(1);
        }
        console.log('Login successful. Token received.');

        // 2. Access Protected Route (Trainer Profile)
        console.log('Accessing Protected Route: /trainers/profile/me...');
        const profileResponse = await axios.get(`${API_URL}/trainers/profile/me`, {
            headers: {
                'Authorization': `Bearer ${accessToken}` // Assuming Bearer token
            }
        });

        if (profileResponse.status === 200) {
            console.log('Protected Route Access Successful!');
            const profile = profileResponse.data.data;
            console.log('Trainer Profile Data:', {
                id: profile.id,
                name: profile.name,
                email: profile.email,
                role: 'Trainer' // Inferred
            });

            if (profile.email !== EMAIL) {
                console.error(`FAILED: Email mismatch. Expected ${EMAIL}, got ${profile.email}`);
                process.exit(1);
            }

            console.log('Dashboard Access Test Passed!');
        } else {
            console.error(`FAILED: Protected route returned status ${profileResponse.status}`);
            process.exit(1);
        }

    } catch (error) {
        console.error('Test Failed Details:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
        process.exit(1);
    }
}

testDashboardAccess();
