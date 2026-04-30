const axios = require('axios');
const fs = require('fs');
const path = require('path');

const API_URL = 'http://localhost:5001/api';

async function verifyUserCreation() {
    try {
        console.log('Starting User Creation Verification...');

        // 1. Login as Super Admin
        console.log('\nLogging in as Super Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'smgroups@gmail.com',
            password: 'in 2025'
        });

        if (!loginRes.data.success) {
            console.error('Login failed:', loginRes.data.message);
            return;
        }

        const token = loginRes.data.accessToken;
        console.log('✅ Login successful. Token received.');

        // 2. Create SPOC Admin
        console.log('\nCreating SPOC Admin (backend-test-spoc@test.com)...');
        try {
            const createRes = await axios.post(`${API_URL}/users`, {
                name: 'Backend Test SPOC',
                email: 'backend-test-spoc@test.com',
                password: 'password123',
                role: 'SPOCAdmin'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            console.log('✅ SPOC Admin created successfully:', createRes.data.message);
        } catch (error) {
            if (error.response && error.response.data.message === 'Email already exists') {
                console.log('⚠️ SPOC Admin already exists (expected if re-running).');
            } else {
                console.error('❌ Failed to create SPOC Admin:', error.response ? error.response.data : error.message);
            }
        }

        // 3. Verify Role Enforcement (Try to create SuperAdmin as SuperAdmin - should fail if we restricted it, or pass if allowed. 
        // But let's test SPOC creating a SPOC - should fail)

        // We need to login as the new SPOC to test their permissions, but we can't easily do that without their token 
        // (and they might not be verified). 
        // However, we can test the SuperAdmin's restriction: SuperAdmin cannot create 'SuperAdmin' role (based on my code logic?)
        // Let's check my code: if (requesterRole === 'SuperAdmin') if (!['SPOCAdmin', 'Trainer'].includes(role)) ...

        console.log('\nTesting Role Enforcement: SuperAdmin trying to create another SuperAdmin...');
        try {
            await axios.post(`${API_URL}/users`, {
                name: 'Fail User',
                email: 'fail-user@test.com',
                password: 'password123',
                role: 'SuperAdmin'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.error('❌ Error: SuperAdmin SHOULD NOT be able to create another SuperAdmin.');
        } catch (error) {
            if (error.response && error.response.status === 403) {
                console.log('✅ Success: SuperAdmin blocked from creating SuperAdmin role.');
            } else {
                console.error('❌ Unexpected error:', error.response ? error.response.data : error.message);
            }
        }

    } catch (error) {
        console.error('Verification failed:', error.message);
        if (error.code) console.error('Error Code:', error.code);
        if (error.response) {
            console.error('Response Status:', error.response.status);
            console.error('Response Data:', error.response.data);
        }
    }
}

verifyUserCreation();
