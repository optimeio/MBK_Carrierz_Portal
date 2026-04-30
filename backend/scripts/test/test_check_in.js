const mongoose = require('mongoose');
const { Schedule, Trainer, Attendance } = require('./models');
const axios = require('axios');
const FormData = require('form-data');

require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Find specific schedule
        let schedule = await Schedule.findById('692bb9b5e16a29c4e7f194f1').populate('trainerId');
        if (!schedule) {
            console.log('No scheduled session found');
            return;
        }

        console.log('Found schedule:', schedule);
        if (!schedule.trainerId) {
            console.log('Trainer ID is null in populated schedule');
            // Try to find a schedule with valid trainer
            const schedules = await Schedule.find({ status: 'scheduled' }).populate('trainerId');
            const validSchedule = schedules.find(s => s.trainerId);
            if (validSchedule) {
                console.log('Found valid schedule:', validSchedule._id);
                schedule = validSchedule;
            } else {
                console.log('No schedule with valid trainer found');
                return;
            }
        }

        console.log('Using Schedule:', schedule._id);
        console.log('Using Trainer:', schedule.trainerId._id);

        // Prepare form data
        const form = new FormData();
        form.append('trainerId', schedule.trainerId._id.toString());
        form.append('collegeId', schedule.collegeId.toString());
        form.append('scheduleId', schedule._id.toString());
        form.append('dayNumber', schedule.dayNumber.toString());
        form.append('checkInTime', '10:00');
        form.append('studentsPresent', '20');
        form.append('studentsAbsent', '0');

        const fs = require('fs');
        form.append('attendancePdf', fs.createReadStream('./dummy_attendance.pdf'));

        // Submit check-in
        try {
            const response = await axios.post('http://localhost:5001/api/attendance/check-in', form, {
                headers: {
                    ...form.getHeaders()
                }
            });
            console.log('Check-in response:', response.data);
        } catch (error) {
            console.error('Check-in failed details:', error);
            if (error.response) {
                console.error('Response data:', error.response.data);
                console.error('Response status:', error.response.status);
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

run();
