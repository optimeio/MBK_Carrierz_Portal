const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function verifyTrainerLogin() {
    try {
        console.log('Verifying Trainer Login...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'verified.trainer@test.com',
            password: 'newpassword123'
        });

        if (loginRes.data.success) {
            console.log('✅ Trainer Login Successful!');
            console.log('Role:', loginRes.data.user.role);
        } else {
            console.error('❌ Login Failed:', loginRes.data.message);
        }
    } catch (error) {
        console.error('❌ Login Error:', error.response ? error.response.data : error.message);
    }
}

verifyTrainerLogin();
