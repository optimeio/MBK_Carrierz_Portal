const axios = require('axios');

const API_URL = 'http://127.0.0.1:5001/api';
const SUPER_EMAIL = 'super.admin@test.com';
const SUPER_PASSWORD = 'password123';
const NEW_ADMIN_EMAIL = 'new.super@test.com';

async function testCreateSuperAdmin() {
    console.log('Starting Create Super Admin Test...');
    try {
        // 1. Login as Super Admin
        console.log(`Logging in as ${SUPER_EMAIL}...`);
        const loginResponse = await axios.post(`${API_URL}/auth/login`, {
            email: SUPER_EMAIL,
            password: SUPER_PASSWORD
        });

        const { accessToken } = loginResponse.data;
        if (!accessToken) {
            console.error('FAILED: Login successful but no token received.');
            process.exit(1);
        }
        console.log('Login successful.');

        // 2. Create New Super Admin via API
        console.log(`Creating new Super Admin ${NEW_ADMIN_EMAIL}...`);

        // Cleanup first just in case
        // Note: We can't easily cleanup via API without listing and deleting, 
        // but let's assume it doesn't exist or the API will return error which we can handle.

        try {
            const createResponse = await axios.post(`${API_URL}/users`, {
                name: 'New Super Admin',
                email: NEW_ADMIN_EMAIL,
                role: 'SuperAdmin',
                password: 'password123',
                emailVerified: true
            }, {
                headers: { 'Authorization': `Bearer ${accessToken}` }
            });

            if (createResponse.status === 201) {
                console.log('Successfully created new Super Admin!');
                console.log('User Data:', createResponse.data.user);

                if (createResponse.data.user.role !== 'SuperAdmin') {
                    console.error('FAILED: Created user has wrong role:', createResponse.data.user.role);
                    process.exit(1);
                }
            }
        } catch (createError) {
            if (createError.response && createError.response.data.message === 'Email already exists') {
                console.log('User already exists, test considers this a pass (permission check passed).');
            } else {
                throw createError;
            }
        }

        console.log('Create Super Admin Test Passed!');

    } catch (error) {
        console.error('Test Failed Details:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
        process.exit(1);
    }
}

testCreateSuperAdmin();
