const axios = require('axios');
const mongoose = require('mongoose');
require('dotenv').config({ path: 'backend/.env' });

const API_URL = 'http://localhost:5001/api';

async function verifyHierarchy() {
    try {
        console.log('Starting Hierarchy Verification...');

        // 1. Login as Super Admin
        console.log('\nLogging in as Super Admin...');
        const saLogin = await axios.post(`${API_URL}/auth/login`, {
            email: 'smgroups@gmail.com',
            password: 'in 2025'
        });
        const saToken = saLogin.data.accessToken;
        const saId = saLogin.data.user.id;
        console.log('✅ Super Admin Logged in. ID:', saId);

        // 2. Create SPOC Admin
        const spocEmail = `spoc-${Date.now()}@test.com`;
        console.log(`\nCreating SPOC Admin (${spocEmail})...`);
        const spocRes = await axios.post(`${API_URL}/users`, {
            name: 'Hierarchy SPOC',
            email: spocEmail,
            password: 'password123',
            role: 'SPOCAdmin'
        }, { headers: { Authorization: `Bearer ${saToken}` } });

        // We need the SPOC's ID. The create response might not return the full user object with ID depending on implementation.
        // Let's fetch it from DB or login.
        console.log('✅ SPOC Admin Created.');

        // 2.5 Manually Verify SPOC Email in DB (to bypass email verification requirement)
        console.log('   Manually verifying SPOC email in DB...');
        await mongoose.connect(process.env.MONGODB_URI);
        await mongoose.connection.db.collection('users').updateOne(
            { email: spocEmail },
            { $set: { emailVerified: true } }
        );
        console.log('   ✅ SPOC Email Verified.');

        // 3. Login as SPOC Admin
        console.log('\nLogging in as new SPOC Admin...');
        const spocLogin = await axios.post(`${API_URL}/auth/login`, {
            email: spocEmail,
            password: 'password123'
        });
        const spocToken = spocLogin.data.accessToken;
        const spocId = spocLogin.data.user.id;
        console.log('✅ SPOC Admin Logged in. ID:', spocId);

        // 4. Create Trainer
        const trainerEmail = `trainer-${Date.now()}@test.com`;
        console.log(`\nCreating Trainer (${trainerEmail})...`);
        const trainerRes = await axios.post(`${API_URL}/trainers`, {
            name: 'Hierarchy Trainer',
            email: trainerEmail,
            phone: '1234567890',
            specialization: 'Testing',
            password: 'password123'
        }, { headers: { Authorization: `Bearer ${spocToken}` } });
        console.log('✅ Trainer Created.');

        // 5. Verify in MongoDB
        console.log('\nVerifying in Database...');
        await mongoose.connect(process.env.MONGODB_URI);

        const spocUser = await mongoose.connection.db.collection('users').findOne({ _id: new mongoose.Types.ObjectId(spocId) });
        const trainerUser = await mongoose.connection.db.collection('users').findOne({ email: trainerEmail });
        // Trainer creation also creates a Trainer profile, but reportingTo is on the Trainer profile? 
        // Wait, my code added reportingTo to the TRAINER PROFILE creation in trainerRoutes.js?
        // Let's check trainerRoutes.js again.
        // I added createdBy and reportingTo to User.create? No, I added them to the User model.
        // In trainerRoutes.js:
        // const user = await User.create({ ..., createdBy: req.user.id, reportingTo: req.user.id });
        // So they are on the User document.

        console.log('\n--- Verification Results ---');

        console.log(`SPOC createdBy matches SuperAdmin ID? ${spocUser.createdBy.toString() === saId}`);
        console.log(`   Expected: ${saId}`);
        console.log(`   Actual:   ${spocUser.createdBy}`);

        console.log(`Trainer createdBy matches SPOC ID? ${trainerUser.createdBy.toString() === spocId}`);
        console.log(`   Expected: ${spocId}`);
        console.log(`   Actual:   ${trainerUser.createdBy}`);

        console.log(`Trainer reportingTo matches SPOC ID? ${trainerUser.reportingTo.toString() === spocId}`);
        console.log(`   Expected: ${spocId}`);
        console.log(`   Actual:   ${trainerUser.reportingTo}`);

        process.exit(0);

    } catch (error) {
        console.error('Verification failed:', error.message);
        if (error.response) {
            console.error('Response Status:', error.response.status);
            console.error('Response Data:', error.response.data);
        }
        process.exit(1);
    }
}

verifyHierarchy();
