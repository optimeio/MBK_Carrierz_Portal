const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5001/api';

// Trainer Credentials (using the one we verified earlier)
const TRAINER_EMAIL = 'verified.trainer@test.com';
const TRAINER_PASSWORD = 'password123'; // Assuming reset to this, or 123456? 
// Wait, I reset it to 123456 in previous session.
// But check reset_trainer_password.js was deleted. 
// I'll try 123456.

async function verifyProfileEnhancement() {
    console.log('🚀 Starting Profile Enhancement Verification...');

    try {
        // 1. Login
        console.log('\n🔑 Logging in as Trainer...');
        let loginRes;
        try {
            loginRes = await axios.post(`${BASE_URL}/auth/login`, {
                email: TRAINER_EMAIL,
                password: 'password123'
            });
        } catch (e) {
            // Try 123456
            console.log('Login with password123 failed, trying 123456');
            loginRes = await axios.post(`${BASE_URL}/auth/login`, {
                email: TRAINER_EMAIL,
                password: '123456'
            });
        }

        const token = loginRes.data.token;
        console.log('✅ Trainer Logged in.');

        // 2. Get Profile
        console.log('\n📅 Fetching Trainer Profile...');
        const profileRes = await axios.get(`${BASE_URL}/trainers/profile/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const profile = profileRes.data.data;
        console.log('Profile Data Keys:', Object.keys(profile));

        if (profile.trainerCode) {
            console.log(`✅ Trainer Code found: ${profile.trainerCode}`);
        } else {
            console.error('❌ Trainer Code NOT found in response!');
        }

        // 3. Upload Profile Picture
        console.log('\n📸 Uploading Profile Picture...');
        // Create a dummy image file
        const dummyImagePath = path.join(__dirname, 'dummy_profile.png');
        fs.writeFileSync(dummyImagePath, 'fake image content');

        const formData = new FormData();
        formData.append('file', fs.createReadStream(dummyImagePath));

        const uploadRes = await axios.post(`${BASE_URL}/trainers/upload-profile-picture`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                ...formData.getHeaders()
            }
        });

        if (uploadRes.data.success) {
            console.log(`✅ Upload Successful. Path: ${uploadRes.data.data.profilePicture}`);
        } else {
            console.error('❌ Upload Failed:', uploadRes.data);
        }

        // 4. Verify Profile again to see if it persisted
        const profileRes2 = await axios.get(`${BASE_URL}/trainers/profile/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (profileRes2.data.data.profilePicture) {
            console.log(`✅ Profile Picture persisted: ${profileRes2.data.data.profilePicture}`);
        } else {
            console.error('❌ Profile Picture not in profile response!');
        }

        // Cleanup
        try { fs.unlinkSync(dummyImagePath); } catch (e) { }

    } catch (error) {
        console.error('Verification Script Failed:', error.message);
        if (error.response) {
            console.error('Server Error Data:', JSON.stringify(error.response.data, null, 2));
        }
        process.exit(1);
    }
}

verifyProfileEnhancement();
