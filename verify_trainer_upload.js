const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

const BASE_URL = 'http://localhost:5001/api';
let TRAINER_TOKEN = '';
let ADMIN_TOKEN = '';

// Mock Data
const TRAINER_CREDENTIALS = {
    email: 'verified.trainer@test.com',
    password: '123456'
};

const ADMIN_CREDENTIALS = {
    email: 'smgroups@gmail.com',
    password: 'in 2025' // Updated password
};

const DUMMY_PDF_PATH = path.join(__dirname, 'dummy_attendance.pdf');
const DUMMY_IMG_PATH = path.join(__dirname, 'dummy_geo.jpg');

async function createDummyFiles() {
    if (!fs.existsSync(DUMMY_PDF_PATH)) fs.writeFileSync(DUMMY_PDF_PATH, 'Dummy PDF Content');
    if (!fs.existsSync(DUMMY_IMG_PATH)) fs.writeFileSync(DUMMY_IMG_PATH, 'Dummy Image Content');
}

async function login(credentials) {
    try {
        const res = await axios.post(`${BASE_URL}/auth/login`, credentials);
        return res.data.accessToken;
    } catch (error) {
        console.error('Login failed:', error.response?.data || error.message);
        throw error;
    }
}

async function verifyTrainerUpload() {
    console.log('🚀 Starting Trainer Upload Verification...');

    await createDummyFiles();

    // 1. Login as Trainer
    console.log('\n🔑 Logging in as Trainer...');
    TRAINER_TOKEN = await login(TRAINER_CREDENTIALS);
    console.log('✅ Trainer Logged in.');

    // 2. Get Trainer Schedule
    console.log('\n📅 Fetching Trainer Schedule...');
    // We first need the trainer ID. Decoded from token or fetched via profile.
    const profileRes = await axios.get(`${BASE_URL}/trainers/profile/me`, {
        headers: { Authorization: `Bearer ${TRAINER_TOKEN}` }
    });
    const trainerId = profileRes.data.data.id;

    // PROBE: Check if we can hit ANY schedule route
    console.log('\n🕵️ Probing /schedules/associations/all ...');
    try {
        const probeRes = await axios.get(`${BASE_URL}/schedules/associations/all`);
        console.log('✅ Probe Successful:', probeRes.status);
    } catch (e) {
        console.error('❌ Probe Failed:', e.message);
        if (e.response) console.error('Probe Error Data:', e.response.data);
    }

    // Fetch schedule
    console.log('\n📅 Fetching Trainer Schedule...');
    const scheduleRes = await axios.get(`${BASE_URL}/schedules/trainer/${trainerId}`, {
        headers: { Authorization: `Bearer ${TRAINER_TOKEN}` }
    });

    const schedules = scheduleRes.data.data;
    if (schedules.length === 0) {
        throw new Error('No schedules found for trainer. Please assign a trainer to a college first.');
    }

    const targetDay = schedules[0]; // Pick the first day
    console.log(`✅ Found Schedule: Day ${targetDay.dayNumber} at ${targetDay.collegeId.name}`);

    // 3. Mark Check-In
    console.log('\n📍 Performing Check-In...');
    const checkInForm = new FormData();
    checkInForm.append('trainerId', trainerId);
    checkInForm.append('collegeId', targetDay.collegeId._id);
    checkInForm.append('scheduleId', targetDay._id);
    checkInForm.append('dayNumber', targetDay.dayNumber);
    checkInForm.append('checkInTime', '09:00');
    checkInForm.append('latitude', '12.9716');
    checkInForm.append('longitude', '77.5946');
    checkInForm.append('studentsPresent', '20');
    checkInForm.append('syllabus', 'Intro to React');
    checkInForm.append('attendancePdf', fs.createReadStream(DUMMY_PDF_PATH));

    const checkInRes = await axios.post(`${BASE_URL}/attendance/check-in`, checkInForm, {
        headers: {
            Authorization: `Bearer ${TRAINER_TOKEN}`,
            ...checkInForm.getHeaders()
        }
    });

    if (checkInRes.data.success) {
        console.log('✅ Check-In Successful.');
    } else {
        throw new Error('Check-In Failed');
    }

    // 4. Mark Check-Out
    console.log('\n🏁 Performing Check-Out...');
    const checkOutForm = new FormData();
    checkOutForm.append('scheduleId', targetDay._id);
    checkOutForm.append('checkOutTime', '17:00');
    checkOutForm.append('latitude', '12.9716');
    checkOutForm.append('longitude', '77.5946');
    checkOutForm.append('checkOutGeoImage', fs.createReadStream(DUMMY_IMG_PATH));
    checkOutForm.append('checkOutSignature', fs.createReadStream(DUMMY_IMG_PATH)); // Reusing image as signature

    const checkOutRes = await axios.post(`${BASE_URL}/attendance/check-out`, checkOutForm, {
        headers: {
            Authorization: `Bearer ${TRAINER_TOKEN}`,
            ...checkOutForm.getHeaders()
        }
    });

    if (checkOutRes.data.success) {
        console.log('✅ Check-Out Successful.');
    } else {
        throw new Error('Check-Out Failed');
    }

    // 5. Login as Super Admin to Verify
    console.log('\n🔑 Logging in as Super Admin...');
    ADMIN_TOKEN = await login(ADMIN_CREDENTIALS);

    console.log('\n🔍 Verifying Data as Super Admin...');
    const collegeDetailsRes = await axios.get(`${BASE_URL}/colleges/${targetDay.collegeId._id}/details`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` }
    });

    const adminDays = collegeDetailsRes.data.days;
    const verifiedDay = adminDays.find(d => d.id === targetDay._id);

    if (verifiedDay) {
        console.log('found day', verifiedDay);
        // Verify Fields
        const checks = [
            verifiedDay.status === 'Completed',
            verifiedDay.verificationStatus === 'pending', // Should be pending after upload
            verifiedDay.attendancePdfUrl !== null,
            verifiedDay.checkOutGeoImageUrl !== null
        ];

        if (checks.every(Boolean)) {
            console.log('✅ SUCCESS: Super Admin sees the uploaded data.');
            console.log(`   - Status: ${verifiedDay.status}`);
            console.log(`   - Verification: ${verifiedDay.verificationStatus}`);
            console.log(`   - PDF URL: ${verifiedDay.attendancePdfUrl}`);
            console.log(`   - Geo Image: ${verifiedDay.checkOutGeoImageUrl}`);
        } else {
            console.error('❌ FAILURE: Data mismatch in Admin View.');
            console.log('Day Data:', JSON.stringify(verifiedDay, null, 2));
        }

    } else {
        console.error('❌ FAILURE: Day not found in Admin Details.');
    }

    // Cleanup
    if (fs.existsSync(DUMMY_PDF_PATH)) fs.unlinkSync(DUMMY_PDF_PATH);
    if (fs.existsSync(DUMMY_IMG_PATH)) fs.unlinkSync(DUMMY_IMG_PATH);
}

verifyTrainerUpload().catch(err => {
    console.error('Verification Script Failed:', err.message);
    if (err.response) {
        console.error('Server Error Data:', JSON.stringify(err.response.data, null, 2));
    }
});
