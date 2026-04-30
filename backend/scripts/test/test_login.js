const axios = require('axios');

const testLogin = async () => {
    try {
        const response = await axios.post('http://localhost:5001/api/auth/login', {
            email: 'newtrainer2@test.com',
            password: 'password123'
        });
        console.log('✅ Login Success:', response.data);
    } catch (error) {
        console.error('❌ Login Failed:', error.response ? error.response.data : error.message);
    }
};

testLogin();
