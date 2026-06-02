const axios = require('axios');
const mongoose = require('mongoose');

const BASE_URL = 'http://localhost:5001/api';

async function verifySpocAssignment() {
    try {
        console.log('--- Starting SPOC Assignment Verification ---');

        // 1. Login as SPOC Admin
        console.log('1. Logging in as SPOC Admin...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'spoc@gmail.com',
            password: '2025' // From seedUser.js
        });
        const token = loginRes.data.accessToken;
        console.log('✅ Login successful.');

        const headers = { Authorization: `Bearer ${token}` };

        // 2. Find "Backend Test College"
        // SPOC Admin can list colleges they manage.
        console.log('2. Fetching Colleges...');
        const collegesRes = await axios.get(`${BASE_URL}/colleges`, { headers });
        const college = collegesRes.data.find(c => c.name === 'Backend Test College');

        if (!college) {
            console.error('❌ College "Backend Test College" not found for SPOC Admin.');
            console.log('Available colleges:', collegesRes.data.map(c => c.name));
            process.exit(1);
        }
        console.log(`✅ Found College: ${college.name} (${college._id})`);

        // 3. Get College Details to find Day 1 (Schedule)
        console.log('3. Fetching College Details (Days)...');
        const detailsRes = await axios.get(`${BASE_URL}/colleges/${college._id}/details`, { headers });
        const days = detailsRes.data.days;
        const day1 = days.find(d => d.dayNumber === 1);

        if (!day1) {
            console.error('❌ Day 1 not found.');
            process.exit(1);
        }
        console.log(`✅ Found Day 1: ID=${day1.id}, Current Trainer=${day1.trainerName}`);

        // 4. Find the Trainer to assign
        // We need 'Verified Trainer'. We can look at the 'trainers' list in the details response.
        const trainers = detailsRes.data.trainers;
        const trainerToAssign = trainers.find(t => t.userId.name === 'Verified Trainer');

        if (!trainerToAssign) {
            console.error('❌ "Verified Trainer" not linked to college. Run link_trainer_script.js first.');
            console.log('Linked Trainers:', trainers.map(t => t.userId.name));
            process.exit(1);
        }
        console.log(`✅ Found Linked Trainer: ${trainerToAssign.userId.name} (${trainerToAssign._id})`);

        // 5. Assign Trainer to Day 1
        console.log('5. Assigning Trainer to Day 1 via PUT /schedules/:id ...');
        const payload = {
            trainerId: trainerToAssign._id,
            scheduledDate: day1.date || new Date().toISOString(), // Use existing date or today
            startTime: '09:00',
            endTime: '17:00'
        };

        const updateRes = await axios.put(`${BASE_URL}/schedules/${day1.id}`, payload, { headers });

        if (updateRes.data.success) {
            console.log('✅ Assignment successful.');
        } else {
            console.error('❌ Assignment failed?', updateRes.data);
        }

        // 6. Verify Persistence
        console.log('6. Verifying Persistence...');
        const verifyRes = await axios.get(`${BASE_URL}/colleges/${college._id}/details`, { headers });
        const updatedDay1 = verifyRes.data.days.find(d => d.dayNumber === 1);

        if (updatedDay1.trainerId === trainerToAssign._id) {
            console.log('✅ SUCCESS: Trainer ID matches in DB.');
            console.log(`   Assigned Trainer Name: ${updatedDay1.trainerName}`);
        } else {
            console.error('❌ FAILURE: Trainer ID mismatch.');
            console.log(`   Expected: ${trainerToAssign._id}, Found: ${updatedDay1.trainerId}`);
        }

    } catch (error) {
        console.error('❌ Error Message:', error.message);
        if (error.response) {
            console.error('❌ Error Status:', error.response.status);
            console.error('❌ Error Data:', JSON.stringify(error.response.data, null, 2));
        }
        process.exit(1);
    }
}

verifySpocAssignment();
