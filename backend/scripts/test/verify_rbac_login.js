const axios = require('axios');

const API_URL = 'http://localhost:5001/api/auth/login';

const users = [
    { role: 'SuperAdmin', email: 'smgroups@gmail.com', password: 'in 2025' },
    { role: 'SPOCAdmin', email: 'spoc@gmail.com', password: '2025' },
    { role: 'Trainer', email: 'verified.trainer@test.com', password: 'newpassword123' }
];

const verifyLogin = async () => {
    console.log('Starting RBAC Login Verification...\n');

    for (const user of users) {
        try {
            console.log(`Testing login for ${user.role} (${user.email})...`);
            const response = await axios.post(API_URL, {
                email: user.email,
                password: user.password
            });

            if (response.status === 200) {
                const responseRole = response.data.user.role;
                if (responseRole === user.role) {
                    console.log(`✅ Success: Logged in as ${user.role}. Response role matches.`);
                } else {
                    console.error(`❌ Failure: Logged in, but role mismatch. Expected ${user.role}, got ${responseRole}`);
                }
            }
        } catch (error) {
            console.error(`❌ Failed to login as ${user.role}:`, error.response ? error.response.data.message : error.message);
        }
        console.log('---');
    }
};

verifyLogin();
