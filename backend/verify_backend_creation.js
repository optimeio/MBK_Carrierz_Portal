const axios = require('axios');

const API_URL = 'http://localhost:5001/api';
const EMAIL = 'smgroups@gmail.com';
const PASSWORD = 'in 2025';

async function testBackend() {
    try {
        console.log('1. Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD,
            role: 'SuperAdmin'
        });
        const token = loginRes.data.accessToken;
        console.log('Login successful. Token:', token.substring(0, 20) + '...');

        const headers = { Authorization: `Bearer ${token}` };

        console.log('\n2. Creating Company...');
        const companyRes = await axios.post(`${API_URL}/companies`, {
            name: 'Backend Test Company',
            adminName: 'Backend Admin',
            email: 'backend@test.com',
            phone: '1234567890',
            address: 'Backend Address'
        }, { headers });
        console.log('Company created:', companyRes.data._id, companyRes.data.name);

        console.log('\n3. Creating Course...');
        const courseRes = await axios.post(`${API_URL}/courses`, {
            title: 'Backend Test Course',
            companyId: companyRes.data._id,
            description: 'Test Description'
        }, { headers });
        console.log('Course created:', courseRes.data._id, courseRes.data.title);

        console.log('\n4. Creating College...');
        const collegeRes = await axios.post(`${API_URL}/colleges`, {
            name: 'Backend Test College',
            city: 'Test City',
            zone: 'North',
            principalName: 'Test Principal',
            phone: '9876543210',
            companyId: companyRes.data._id,
            courseId: courseRes.data._id
        }, { headers });
        console.log('College created:', collegeRes.data._id, collegeRes.data.name);

        console.log('\n5. Verifying Days...');
        // We can fetch college details or check schedule collection directly if we had a route.
        // Let's use the Super Admin College Details route logic: GET /colleges/:id/details
        const detailsRes = await axios.get(`${API_URL}/colleges/${collegeRes.data._id}/details`, { headers });

        const days = detailsRes.data.days || [];
        console.log(`Found ${days.length} days.`);
        if (days.length === 12) {
            console.log('✅ SUCCESS: 12 Days were auto-generated.');
        } else {
            console.error('❌ FAILURE: Expected 12 days, found ' + days.length);
        }

    } catch (error) {
        if (error.response) {
            console.error('Test Failed Status:', error.response.status);
            console.error('Test Failed Data:', JSON.stringify(error.response.data, null, 2));
        } else if (error.request) {
            console.error('Test Failed: No response received (Server down?)');
        } else {
            console.error('Test Failed Message:', error.message);
        }
    }
}

testBackend();
