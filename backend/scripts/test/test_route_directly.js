const axios = require('axios');

const testRoute = async () => {
    try {
        console.log('Testing PUT /api/attendance/:id/verify endpoint...\n');

        const attendanceId = '692bf5d6b7dcf553a544f7b1';
        const url = `http://localhost:5001/api/attendance/${attendanceId}/verify`;

        console.log('URL:', url);
        console.log('Payload:', { status: 'approved', comment: 'Test' });

        const response = await axios.put(url, {
            status: 'approved',
            comment: 'Test approval from script'
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('\n✅ SUCCESS!');
        console.log('Status:', response.status);
        console.log('Data:', response.data);

    } catch (error) {
        console.log('\n❌ FAILED!');
        console.log('Error status:', error.response?.status);
        console.log('Error data:', error.response?.data);
        console.log('Error message:', error.message);
    }
};

testRoute();
