const axios = require('axios');

const API_URL = 'http://localhost:5001/api';
const USER_EMAIL = 'user@gmail.com';
const USER_PASSWORD = 'password';

async function debugFullFlow() {
    try {
        console.log('🚀 Debugging Full Flow: Company -> Course -> College\n');

        // 1. Login
        console.log('1️⃣  Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: USER_EMAIL,
            password: USER_PASSWORD
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Login successful\n');

        // 2. Create Company
        console.log('2️⃣  Creating Company...');
        const companyData = {
            name: `Debug Company ${Date.now()}`,
            adminName: 'Debug Admin',
            email: `debug${Date.now()}@example.com`,
            phone: '1234567890',
            plan: 'Pro'
        };
        const createCompanyRes = await axios.post(`${API_URL}/companies`, companyData, { headers });
        const companyId = createCompanyRes.data._id;
        console.log(`✅ Company Created: ${companyId} (${createCompanyRes.data.name})`);

        // 3. Verify Company in List
        console.log('3️⃣  Verifying Company in List...');
        const companiesRes = await axios.get(`${API_URL}/companies`, { headers });
        const foundCompany = companiesRes.data.find(c => c._id === companyId);
        if (foundCompany) {
            console.log(`✅ Company found in list.`);
        } else {
            console.error(`❌ Company NOT found in list!`);
        }
        console.log('');

        // 4. Create Course
        console.log('4️⃣  Creating Course...');
        const courseData = {
            title: `Debug Course ${Date.now()}`,
            description: 'Debug Description',
            duration: 100,
            companyId: companyId
        };
        const createCourseRes = await axios.post(`${API_URL}/courses`, courseData, { headers });
        const courseId = createCourseRes.data._id;
        console.log(`✅ Course Created: ${courseId} (${createCourseRes.data.title})`);

        // 5. Verify Course in List
        console.log('5️⃣  Verifying Course in List...');
        const coursesRes = await axios.get(`${API_URL}/courses?companyId=${companyId}`, { headers });
        const foundCourse = coursesRes.data.find(c => c._id === courseId);
        if (foundCourse) {
            console.log(`✅ Course found in list.`);
        } else {
            console.error(`❌ Course NOT found in list!`);
        }
        console.log('');

        // 6. Create College
        console.log('6️⃣  Creating College...');
        const collegeData = {
            name: `Debug College ${Date.now()}`,
            zone: 'North',
            city: 'Debug City',
            principalName: 'Debug Principal',
            phone: '9876543210',
            companyId: companyId,
            courseId: courseId
        };
        const createCollegeRes = await axios.post(`${API_URL}/colleges`, collegeData, { headers });
        const collegeId = createCollegeRes.data._id;
        console.log(`✅ College Created: ${collegeId} (${createCollegeRes.data.name})`);

        // 7. Verify College in List (via Course filter)
        console.log('7️⃣  Verifying College in List (via Course filter)...');
        const collegesRes = await axios.get(`${API_URL}/colleges?courseId=${courseId}`, { headers });
        const foundCollege = collegesRes.data.find(c => c._id === collegeId);
        if (foundCollege) {
            console.log(`✅ College found in list.`);
            if (foundCollege.courseId === courseId) {
                console.log(`✅ College has correct courseId: ${foundCollege.courseId}`);
            } else {
                console.warn(`⚠️ College courseId mismatch! Expected ${courseId}, got ${foundCollege.courseId}`);
            }
        } else {
            console.error(`❌ College NOT found in list!`);
            console.log('   Returned Colleges:', collegesRes.data.map(c => c._id));
        }

    } catch (error) {
        console.error('❌ Debug Script Error:', error.response ? error.response.data : error.message);
    }
}

debugFullFlow();
