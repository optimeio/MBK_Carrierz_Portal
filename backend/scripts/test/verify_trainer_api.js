const axios = require('axios');
require('dotenv').config();

const API_URL = 'http://localhost:5001/api';
const EMAIL = 'cvncgncnc12@gmail.com';

async function verifyTrainerData() {
    try {
        console.log(`1. Logging in as ${EMAIL}...`);
        let accessToken;

        // Try password 123456
        try {
            const loginRes = await axios.post(`${API_URL}/auth/login`, {
                email: EMAIL,
                password: '123456'
            });
            accessToken = loginRes.data.accessToken;
            console.log('✅ Login successful with password "123456"');
        } catch (e) {
            console.log('⚠️ Login failed with "123456", trying "120702"...');
            try {
                const loginRes = await axios.post(`${API_URL}/auth/login`, {
                    email: EMAIL,
                    password: '120702'
                });
                accessToken = loginRes.data.accessToken;
                console.log('✅ Login successful with password "120702"');
            } catch (e2) {
                console.error('❌ Login failed:', e2.response?.data || e2.message);
                return;
            }
        }

        const config = {
            headers: { Authorization: `Bearer ${accessToken}` }
        };

        console.log('\n2. Fetching Trainer Profile...');
        const profileRes = await axios.get(`${API_URL}/trainers/profile/me`, config);
        const trainerId = profileRes.data.data?.id || profileRes.data.id;
        console.log(`✅ Trainer ID: ${trainerId}`);

        console.log('\n3. Fetching Schedules for NOV 2025...');
        const novRes = await axios.get(`${API_URL}/schedules/trainer/${trainerId}?month=11&year=2025`, config);
        console.log(`Found ${novRes.data.data.length} schedules in Nov.`);
        novRes.data.data.forEach(s => {
            console.log(`   - [${s.scheduledDate}] ${s.collegeId?.name} (Status: ${s.status}, Attendance: ${s.attendanceStatus})`);
        });

        console.log('\n4. Fetching Schedules for DEC 2025...');
        const decRes = await axios.get(`${API_URL}/schedules/trainer/${trainerId}?month=12&year=2025`, config);
        console.log(`Found ${decRes.data.data.length} schedules in Dec.`);
        decRes.data.data.forEach(s => {
            console.log(`   - [${s.scheduledDate}] ${s.collegeId?.name} (Status: ${s.status}, Attendance: ${s.attendanceStatus})`);
        });

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

verifyTrainerData();
