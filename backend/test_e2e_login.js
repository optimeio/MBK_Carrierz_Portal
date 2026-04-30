const axios = require('axios');

const API_URL = 'http://127.0.0.1:5001/api';
const EMAIL = 'verified.trainer@test.com';
const PASSWORD = 'password123';

async function testLogin() {
    console.log('Starting E2E Login Test (API Level)...');
    try {
        // 1. Login
        console.log(`Attempting login for ${EMAIL} at ${API_URL}/auth/login...`);
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });

        if (loginResponse.status === 200) {
            console.log('Login Successful!');
            const { accessToken, user } = loginResponse.data;

            if (!accessToken) {
                console.error('FAILED: No access token received.');
                process.exit(1);
            }
            console.log('Access Token received.');

            if (user.role !== 'Trainer') {
                console.error(`FAILED: Incorrect role. Expected 'Trainer', got '${user.role}'`);
                process.exit(1);
            }
            console.log(`User Role verified: ${user.role}`);
            console.log('E2E Login Test Passed!');
        } else {
            console.error(`Login failed with status: ${loginResponse.status}`);
        }

    } catch (error) {
        console.error('Test Failed Details:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('No response received. Request:', error.request);
        } else {
            console.error('Error Message:', error.message);
        }
        process.exit(1);
    }
}

testLogin();
