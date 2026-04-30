const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function debugCollegeCreation() {
    try {
        console.log('🚀 Debugging College Creation & Linking...\n');

        // 1. Login
        console.log('1️⃣  Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        const headers = { Authorization: `Bearer ${token}` };
        console.log('✅ Login successful\n');

        // 2. Get a Company and Course
        console.log('2️⃣  Fetching Company and Course...');
        const companiesRes = await axios.get(`${API_URL}/companies`, { headers });
        if (companiesRes.data.length === 0) throw new Error('No companies found');
        const companyId = companiesRes.data[0]._id;

        const coursesRes = await axios.get(`${API_URL}/courses?companyId=${companyId}`, { headers });
        if (coursesRes.data.length === 0) throw new Error('No courses found');
        const courseId = coursesRes.data[0]._id;
        console.log(`✅ Using Company: ${companyId}, Course: ${courseId}\n`);

        // 3. Create a College
        console.log('3️⃣  Creating a new College...');
        const newCollegeData = {
            name: `Test College ${Date.now()}`,
            zone: 'North',
            city: 'Test City',
            principalName: 'Test Principal',
            phone: '1234567890',
            companyId: companyId,
            courseId: courseId
        };

        const createRes = await axios.post(`${API_URL}/colleges`, newCollegeData, { headers });
        const newCollegeId = createRes.data._id;
        console.log(`✅ College Created: ${newCollegeId} (${createRes.data.name})`);

        // Verify fields were saved
        if (createRes.data.principalName !== 'Test Principal') {
            console.error('❌ Principal Name NOT saved! Model update failed?');
        } else {
            console.log('✅ Principal Name saved correctly.');
        }

        // 4. Verify Link to Course
        console.log('\n4️⃣  Verifying Link to Course...');
        const courseRes = await axios.get(`${API_URL}/courses`, { headers }); // Get all courses to find ours
        // Note: GET /courses doesn't return single course details with populated colleges usually, 
        // but let's check the GET /colleges?courseId=... route which the frontend uses.

        const collegesRes = await axios.get(`${API_URL}/colleges?courseId=${courseId}`, { headers });
        const linkedColleges = collegesRes.data;

        const isLinked = linkedColleges.some(c => c._id === newCollegeId);

        if (isLinked) {
            console.log(`✅ SUCCESS: College ${newCollegeId} is linked to Course ${courseId}`);
            console.log(`   Found ${linkedColleges.length} colleges for this course.`);
        } else {
            console.error(`❌ FAILURE: College ${newCollegeId} NOT found in Course ${courseId} list!`);
            console.log('   Linked Colleges:', linkedColleges.map(c => c._id));
        }

    } catch (error) {
        console.error('❌ Debug Script Error:', error.response ? error.response.data : error.message);
    }
}

debugCollegeCreation();
