const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Trainer = require('../models/Trainer');
require('dotenv').config();

const API_URL = 'http://localhost:5001/api';
const TEST_FILE_PATH = path.join(__dirname, 'test-doc.txt');

// Create a dummy file for testing
fs.writeFileSync(TEST_FILE_PATH, 'This is a test document content.');

const runVerification = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Login as Super Admin
        console.log('\n--- Logging in as Super Admin ---');
        const adminLogin = await axios.post(`${API_URL}/auth/login`, {
            email: 'superadmin@example.com',
            password: 'password123'
        });
        const adminToken = adminLogin.data.accessToken;
        console.log('Super Admin logged in.');

        // 2. Find a Trainer to test with
        const trainer = await Trainer.findOne();
        if (!trainer) {
            throw new Error('No trainer found in DB');
        }
        const trainerId = trainer._id.toString();
        console.log(`Testing with Trainer ID: ${trainerId}`);

        // Test A: Super Admin uploads Resume
        console.log('\n--- Test A: Super Admin uploads Resume ---');
        const formA = new FormData();
        formA.append('document', fs.createReadStream(TEST_FILE_PATH), {
            filename: 'test-doc.pdf',
            contentType: 'application/pdf'
        });
        formA.append('documentType', 'resume');
        formA.append('targetTrainerId', trainerId);

        const resA = await axios.post(`${API_URL}/trainer-documents/upload`, formA, {
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                ...formA.getHeaders()
            }
        });
        console.log('Upload A Status:', resA.status);

        // Verify DB
        const trainerAfterA = await Trainer.findById(trainerId);
        console.log('DB Resume Path:', trainerAfterA.documents.resume.file);
        console.log('DB Resume Verified:', trainerAfterA.documents.resume.verified);

        if (!trainerAfterA.documents.resume.file) throw new Error('Resume file path not updated in DB');
        if (trainerAfterA.documents.resume.verified !== false) throw new Error('Resume verification status not reset');


        // Test B: Super Admin uploads PAN (mapped to pan_front)
        console.log('\n--- Test B: Super Admin uploads PAN ---');
        const formB = new FormData();
        formB.append('document', fs.createReadStream(TEST_FILE_PATH), {
            filename: 'test-doc.pdf',
            contentType: 'application/pdf'
        });
        formB.append('documentType', 'pan_front');
        formB.append('targetTrainerId', trainerId);

        const resB = await axios.post(`${API_URL}/trainer-documents/upload`, formB, {
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                ...formB.getHeaders()
            }
        });
        console.log('Upload B Status:', resB.status);

        // Verify DB
        const trainerAfterB = await Trainer.findById(trainerId);
        console.log('DB PAN Path:', trainerAfterB.documents.pan.file);

        if (!trainerAfterB.documents.pan.file) throw new Error('PAN file path not updated in DB');


        // Test C: Super Admin Re-uploads Resume (Check path change)
        console.log('\n--- Test C: Super Admin Re-uploads Resume ---');
        const formC = new FormData();
        formC.append('document', fs.createReadStream(TEST_FILE_PATH), {
            filename: 'test-doc-v2.pdf',
            contentType: 'application/pdf'
        });
        formC.append('documentType', 'resume');
        formC.append('targetTrainerId', trainerId);

        const resC = await axios.post(`${API_URL}/trainer-documents/upload`, formC, {
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                ...formC.getHeaders()
            }
        });
        console.log('Upload C Status:', resC.status);

        const trainerAfterC = await Trainer.findById(trainerId);
        console.log('DB Resume Path After Re-upload:', trainerAfterC.documents.resume.file);

        // Ensure it's not null
        if (!trainerAfterC.documents.resume.file) throw new Error('Resume file path lost after re-upload');

        console.log('\nSUCCESS: All verification tests passed.');
        process.exit(0);

    } catch (error) {
        console.error('\nFAILURE:', error.message);
        if (error.response) {
            console.error('Response Status:', error.response.status);
            console.error('Response Data:', JSON.stringify(error.response.data, null, 2));
        }
        process.exit(1);
    } finally {
        // Cleanup
        if (fs.existsSync(TEST_FILE_PATH)) fs.unlinkSync(TEST_FILE_PATH);
        await mongoose.disconnect();
    }
};

runVerification();
