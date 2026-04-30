const axios = require('axios');

const debugTrainers = async () => {
    try {
        console.log('Attempting login...');
        // Login
        const loginRes = await axios.post('http://127.0.0.1:5001/api/auth/login', {
            email: 'smgroups@gmail.com',
            password: 'in 2025'
        });

        const token = loginRes.data.accessToken;
        console.log('Login successful. Token obtained.');

        // Fetch Trainers
        console.log('Fetching trainers...');
        const trainersRes = await axios.get('http://127.0.0.1:5001/api/trainers', {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Trainers Response Status:', trainersRes.status);
        console.log('Trainers Response Data Type:', Array.isArray(trainersRes.data) ? 'Array' : typeof trainersRes.data);
        console.log('Trainers Response Data:', JSON.stringify(trainersRes.data, null, 2));

    } catch (error) {
        console.error('Detailed Error:', error.message);
        if (error.response) {
            console.error('Response Status:', error.response.status);
            console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('No response received');
        }
    }
};

debugTrainers();
