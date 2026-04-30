const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function verify12Days() {
    try {
        console.log('🚀 Starting Verification: 12 Days Schedule Generation\n');

        // 1. Login as Super Admin
        console.log('1️⃣  Logging in as Super Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Login successful\n');

        // 2. Get a Company and Course (to link the college)
        console.log('2️⃣  Fetching existing Company and Course...');
        const companiesRes = await axios.get(`${API_URL}/companies`, { headers });
        const company = companiesRes.data[0];

        if (!company) throw new Error('No companies found. Run seedData.js first.');
        console.log(`   Using Company: ${company.name} (${company._id})`);

        const coursesRes = await axios.get(`${API_URL}/courses?companyId=${company._id}`, { headers });
        const course = coursesRes.data[0];

        if (!course) throw new Error('No courses found for this company.');
        console.log(`   Using Course: ${course.title} (${course._id})\n`);

        // 3. Create a New College
        console.log('3️⃣  Creating new College with 12-day schedule...');
        const collegeData = {
            name: `Test College ${Date.now()}`,
            location: 'Test City',
            principalName: 'Test Principal',
            phone: '1234567890',
            email: `test${Date.now()}@college.com`,
            website: 'www.test.com',
            zone: 'North',
            city: 'Test City',
            companyId: company._id,
            courseId: course._id // This triggers the linking
        };

        const createRes = await axios.post(`${API_URL}/colleges`, collegeData, { headers });
        const newCollege = createRes.data;
        console.log(`✅ College Created: ${newCollege.name} (${newCollege._id})\n`);

        // 4. Fetch College Details to verify 12 days
        console.log('4️⃣  Fetching College Details to verify 12 days...');
        const detailsRes = await axios.get(`${API_URL}/colleges/${newCollege._id}/details`, { headers });
        const { days } = detailsRes.data;

        console.log(`\n📊 Found ${days.length} Days in Schedule:\n`);

        if (days.length === 12) {
            console.log('✅ SUCCESS: Exactly 12 days were generated!');
            console.log('----------------------------------------');
            days.forEach(day => {
                console.log(`   Day ${day.dayNumber}: ${day.status} | ${day.time}`);
            });
            console.log('----------------------------------------');
        } else {
            console.error(`❌ FAILED: Expected 12 days, found ${days.length}`);
        }

    } catch (error) {
        console.error('❌ Verification Failed:', error.response ? error.response.data : error.message);
    }
}

verify12Days();
