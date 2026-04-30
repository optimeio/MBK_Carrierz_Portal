const axios = require('axios');

const debugDocs = async () => {
    try {
        // Login
        const loginRes = await axios.post('http://localhost:5001/api/auth/login', {
            email: 'smgroups@gmail.com',
            password: 'in 2025'
        });

        const token = loginRes.data.accessToken;
        console.log('Login successful.');

        // Get Trainer ID for Barthi (from previous DB check: 692d5b8d5c5e98f25366eac4)
        const trainerId = '692d5b8d5c5e98f25366eac4';

        // Fetch Documents
        const docsRes = await axios.get(`http://localhost:5001/api/trainer-documents/trainer/${trainerId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Docs Response Status:', docsRes.status);
        console.log('Docs Data:', JSON.stringify(docsRes.data, null, 2));

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) console.error(error.response.data);
    }
};

debugDocs();
