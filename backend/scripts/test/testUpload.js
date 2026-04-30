const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5001/api';

const testUpload = async () => {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'barthi904738@gmail.com',
            password: '120702'
        });

        console.log('Login Response:', loginRes.data);
        const token = loginRes.data.token || loginRes.data.data?.token || loginRes.data.accessToken;
        console.log('Token:', token);

        if (!token) {
            throw new Error('No token found in login response');
        }

        // 2. Create dummy file
        const filePath = path.join(__dirname, 'dummy.pdf');
        fs.writeFileSync(filePath, 'dummy content');

        // 3. Upload file
        console.log('Uploading file...');
        const form = new FormData();
        form.append('document', fs.createReadStream(filePath));
        form.append('documentType', 'resume');

        const uploadRes = await axios.post(`${API_URL}/trainer-documents/upload`, form, {
            headers: {
                ...form.getHeaders(),
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('Upload response:', uploadRes.data);

        // 4. Get Profile
        console.log('Fetching profile...');
        const profileRes = await axios.get(`${API_URL}/trainers/profile/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('Profile documents:', JSON.stringify(profileRes.data.data.documents, null, 2));

    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testUpload();
