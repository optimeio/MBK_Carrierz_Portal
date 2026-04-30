const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function debugCompanyDetails() {
    try {
        console.log('🚀 Debugging Company Details API...\n');

        // 1. Login
        console.log('1️⃣  Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Login successful\n');

        // 2. Get All Companies to find a valid ID
        console.log('2️⃣  Fetching all companies...');
        const companiesRes = await axios.get(`${API_URL}/companies`, { headers });
        const companies = companiesRes.data;

        if (companies.length === 0) {
            console.error('❌ No companies found! Run seedData.js.');
            return;
        }

        const companyId = companies[0]._id;
        console.log(`✅ Found ${companies.length} companies. Using ID: ${companyId}\n`);

        // 3. Fetch Company Details (Individual)
        console.log(`3️⃣  Fetching Company Details for ${companyId}...`);
        try {
            const companyRes = await axios.get(`${API_URL}/companies/${companyId}`, { headers });
            console.log('✅ Company Fetch Success:', companyRes.data.name);
        } catch (err) {
            console.error('❌ Company Fetch Failed:', err.response ? err.response.data : err.message);
        }

        // 4. Fetch Courses for Company
        console.log(`\n4️⃣  Fetching Courses for Company ${companyId}...`);
        try {
            const coursesRes = await axios.get(`${API_URL}/courses?companyId=${companyId}`, { headers });
            console.log(`✅ Courses Fetch Success: Found ${coursesRes.data.length} courses`);
        } catch (err) {
            console.error('❌ Courses Fetch Failed:', err.response ? err.response.data : err.message);
        }

    } catch (error) {
        console.error('❌ Debug Script Error:', error.response ? error.response.data : error.message);
    }
}

debugCompanyDetails();
