const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function testAuth() {
    console.log('--- Testing Secure Authentication ---');

    // 1. Test Invalid Email Format
    try {
        console.log('\n1. Testing Invalid Email Format...');
        await axios.post(`${API_URL}/auth/login`, {
            email: 'invalid-email',
            password: 'password'
        });
        console.error('❌ Failed: Should have rejected invalid email');
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log('✅ Passed: Rejected invalid email');
            console.log('Response:', error.response.data);
        } else {
            console.error('❌ Failed: Unexpected error', error.message);
        }
    }

    // 2. Test Missing Password
    try {
        console.log('\n2. Testing Missing Password...');
        await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com'
        });
        console.error('❌ Failed: Should have rejected missing password');
    } catch (error) {
        if (error.response && error.response.status === 400) {
            console.log('✅ Passed: Rejected missing password');
            console.log('Response:', error.response.data);
        } else {
            console.error('❌ Failed: Unexpected error', error.message);
        }
    }

    // 3. Test Valid Login
    try {
        console.log('\n3. Testing Valid Login...');
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com',
            password: 'password'
        });
        if (res.data.token) {
            console.log('✅ Passed: Login successful');
            console.log('Token received');
        } else {
            console.error('❌ Failed: No token received');
        }
    } catch (error) {
        console.error('❌ Failed: Valid login failed', error.message);
        if (error.response) console.error(error.response.data);
    }
}

testAuth();
