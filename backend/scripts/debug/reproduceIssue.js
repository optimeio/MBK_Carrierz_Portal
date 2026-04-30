const axios = require('axios');
const mongoose = require('mongoose');
const { Attendance, Schedule } = require('./models');
require('dotenv').config();

const reproduce = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // 1. Find a schedule that has an attendance record
        const attendance = await Attendance.findOne().sort({ createdAt: -1 });
        if (!attendance) {
            console.log('No attendance found');
            process.exit(0);
        }

        console.log(`Found attendance: ${attendance._id}`);
        console.log(`Current Status: ${attendance.verificationStatus}`);
        console.log(`Schedule ID: ${attendance.scheduleId}`);

        // 2. Force status to 'approved'
        attendance.verificationStatus = 'approved';
        await attendance.save();
        console.log('Set status to approved');

        // 3. Call Check-Out API
        const formData = {
            scheduleId: attendance.scheduleId.toString(),
            checkOutTime: '19:00',
            latitude: 12.34,
            longitude: 56.78,
            location: 'Test Location'
        };

        console.log('Calling Check-Out API...');
        try {
            const response = await axios.post('http://localhost:5001/api/attendance/check-out', formData, {
                headers: { 'Content-Type': 'multipart/form-data' } // axios might need help with boundary if using FormData object, but here sending JSON-like body might fail if multer expects multipart.
                // Multer expects multipart/form-data.
            });
            console.log('Check-Out Response:', response.data.success);
        } catch (err) {
            // If it fails because of multipart, I'll use 'form-data' library
            console.log('API Call failed (likely format):', err.message);

            // Let's try constructing proper multipart request
            const FormData = require('form-data');
            const form = new FormData();
            form.append('scheduleId', attendance.scheduleId.toString());
            form.append('checkOutTime', '19:00');
            form.append('latitude', '12.34');
            form.append('longitude', '56.78');
            form.append('location', 'Test Location');

            const response = await axios.post('http://localhost:5001/api/attendance/check-out', form, {
                headers: { ...form.getHeaders() }
            });
            console.log('Check-Out Response (Multipart):', response.data.success);
        }

        // 4. Check status again
        const updatedAttendance = await Attendance.findById(attendance._id);
        console.log(`New Status: ${updatedAttendance.verificationStatus}`);

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

reproduce();
