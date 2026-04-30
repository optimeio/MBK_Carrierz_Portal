const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

const testCheckIn = async () => {
    try {
        const form = new FormData();
        form.append('scheduleId', '692be14f229e60f68c4aa29b');
        form.append('trainerId', '6929a92f75b60af882690359');
        form.append('collegeId', '692984302951817a9afaeac2');
        form.append('courseId', '692a6aa91a72a6f4f3d50b6e');
        form.append('dayNumber', '1');
        form.append('checkInTime', '09:00');
        form.append('studentsPresent', '10');
        form.append('studentsAbsent', '0');
        form.append('latitude', '28.7041');
        form.append('longitude', '77.1025');

        // Optional: Append a dummy file if needed
        // form.append('attendancePdf', fs.createReadStream('dummy.pdf'));

        const response = await axios.post('http://localhost:5001/api/attendance/check-in', form, {
            headers: {
                ...form.getHeaders()
            }
        });

        console.log('Response:', response.data);
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
};

testCheckIn();
