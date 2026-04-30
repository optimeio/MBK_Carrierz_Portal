const axios = require('axios');

const API_URL = 'http://localhost:5001/api';

async function run() {
    try {
        // 1. Login
        console.log('Logging in...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'user@gmail.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        console.log('Login successful, token obtained.');

        const config = {
            headers: { Authorization: `Bearer ${token}` }
        };

        // 2. Get Companies
        console.log('Fetching companies...');
        const companiesRes = await axios.get(`${API_URL}/companies`, config);
        const company = companiesRes.data[0];
        if (!company) throw new Error('No companies found');
        console.log('Using company:', company._id, company.name);

        // 3. Get Courses
        console.log('Fetching courses...');
        const coursesRes = await axios.get(`${API_URL}/courses?companyId=${company._id}`, config);
        const course = coursesRes.data[0];
        if (!course) throw new Error('No courses found');
        console.log('Using course:', course._id, course.title);

        // 4. Create College (Invalid Payload)
        console.log('Creating college...');
        const payload = {
            // name: "Debug API College", // REMOVED to trigger validation error
            zone: "North",
            city: "Debug City",
            principalName: "Debug Principal",
            phone: "1234567890", // Providing phone as string
            // email: "", // REMOVED
            // website: "", // REMOVED
            companyId: company._id,
            courseId: course._id
        };
        console.log('Payload:', payload);

        const createRes = await axios.post(`${API_URL}/colleges`, payload, config);
        console.log('College created successfully:', createRes.data);

    } catch (error) {
        console.error('Error occurred:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error(error.message);
        }
    }
}

run();
