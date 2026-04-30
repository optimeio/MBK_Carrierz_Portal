const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5000/api';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function simulateSubmission() {
    console.log('Starting full simulation...');

    try {
        // 1. Login as SPOC Admin
        console.log('Logging in as SPOC Admin...');
        const spocLogin = await axios.post(`${API_URL}/auth/login`, {
            email: 'spoc',
            password: '1234'
        });
        const spocToken = spocLogin.data.token;
        console.log('SPOC Login successful.');

        // 2. Create a Test Trainer
        const trainerEmail = `test.trainer.${Date.now()}@example.com`;
        console.log(`Creating Trainer: ${trainerEmail}`);
        const createTrainerRes = await axios.post(`${API_URL}/trainers`, {
            name: 'Test Trainer',
            email: trainerEmail,
            password: 'password123',
            phone: '1234567890',
            specialization: 'Testing'
        }, {
            headers: { Authorization: `Bearer ${spocToken}` }
        });
        const trainer = createTrainerRes.data.trainer;
        console.log('Trainer created:', trainer.id);

        // 3. Fetch Associations to get valid IDs
        console.log('Fetching associations...');
        const assocRes = await axios.get(`${API_URL}/schedules/associations/all`, {
            headers: { Authorization: `Bearer ${spocToken}` }
        });

        const companyId = assocRes.data.data.companies[0].id;
        const courseId = assocRes.data.data.courses[0].id;
        const collegeId = assocRes.data.data.colleges[0].id;
        console.log(`Using Company: ${companyId}, Course: ${courseId}, College: ${collegeId}`);

        // 4. Create Schedule
        console.log('Creating Schedule...');
        const scheduleRes = await axios.post(`${API_URL}/schedules/create`, {
            trainerId: trainer.id,
            companyId,
            courseId,
            collegeId,
            dayNumber: 1,
            scheduledDate: new Date().toISOString().split('T')[0],
            startTime: '09:00',
            endTime: '17:00',
            subject: 'Test Subject',
            createdBy: null
        }, {
            headers: { Authorization: `Bearer ${spocToken}` }
        });
        const schedule = scheduleRes.data.data;
        console.log('Schedule created:', schedule.id);

        // 5. Login as New Trainer
        console.log('Logging in as New Trainer...');
        const trainerLogin = await axios.post(`${API_URL}/auth/login`, {
            email: trainerEmail,
            password: 'password123'
        });
        const trainerToken = trainerLogin.data.token;
        console.log('Trainer Login successful.');

        // 6. Wait (to allow browser to be ready if running in parallel)
        console.log('Waiting 20 seconds before submission...');
        await sleep(20000);

        // 7. Submit Attendance
        const form = new FormData();
        form.append('trainerId', trainer.id);
        form.append('collegeId', collegeId);
        form.append('scheduleId', schedule.id);
        form.append('dayNumber', 1);
        form.append('date', new Date().toISOString().split('T')[0]);
        form.append('latitude', '12.9716');
        form.append('longitude', '77.5946');
        form.append('locationCapturedAt', new Date().toISOString());

        const dummyImgPath = path.join(__dirname, 'dummy.jpg');
        const dummyPdfPath = path.join(__dirname, 'dummy.pdf');
        fs.writeFileSync(dummyImgPath, 'dummy image content');
        fs.writeFileSync(dummyPdfPath, 'dummy pdf content');

        form.append('attendancePdf', fs.createReadStream(dummyPdfPath));
        form.append('studentsPhoto', fs.createReadStream(dummyImgPath));
        form.append('signature', fs.createReadStream(dummyImgPath));

        console.log('Submitting attendance...');
        const submitResponse = await axios.post(`${API_URL}/attendance/submit`, form, {
            headers: {
                ...form.getHeaders(),
                Authorization: `Bearer ${trainerToken}`
            }
        });

        console.log('Attendance submitted successfully:', submitResponse.data);
        fs.unlinkSync(dummyImgPath);
        fs.unlinkSync(dummyPdfPath);

    } catch (error) {
        console.error('Simulation failed:', error.response ? error.response.data : error.message);
        if (error.response && error.response.data) {
            console.error('Error details:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

simulateSubmission();
