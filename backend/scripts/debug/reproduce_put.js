const axios = require('axios');
const mongoose = require('mongoose');
const { User } = require('./models'); // Assuming run from backend/
const connectDB = require('./config/database');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function reproduce() {
    try {
        await connectDB();

        // Find a user to update
        const user = await User.findOne({ email: 'superadmin@gmail.com' });
        if (!user) {
            console.error('User not found');
            process.exit(1);
        }

        const userId = user._id.toString();
        console.log(`Testing PUT /api/users/${userId}`);

        const url = `http://localhost:5001/api/users/${userId}`;
        const data = {
            name: 'Updated Name',
            password: 'newpassword123' // Optional: Uncomment to test password update
        };

        try {
            const response = await axios.put(url, data);
            console.log('✅ Success:', response.data);
        } catch (error) {
            console.error('❌ Request Failed:');
            if (error.response) {
                console.error('Status:', error.response.status);
                console.error('Data:', error.response.data);
            } else if (error.request) {
                console.error('No response received (Server down?)');
            } else {
                console.error('Error:', error.message);
            }
        }
    } catch (err) {
        console.error('Script Error:', err);
    } finally {
        // mongoose.connection.close(); // Don't close immediately if async request pending? Axios await handles it.
        process.exit(0);
    }
}

reproduce();
