// Direct API test
const fetch = require('node-fetch');

const testVerifyAPI = async () => {
    const attendanceId = '692bf5d6b7dcf553a544f7b1'; // Use the ID from previous test

    console.log('Testing API directly with fetch...');
    console.log('Attendance ID:', attendanceId);

    try {
        const response = await fetch(`http://localhost:5001/api/attendance/${attendanceId}/verify`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                status: 'approved',
                comment: 'Test approval'
            })
        });

        const data = await response.json();
        console.log('Response status:', response.status);
        console.log('Response data:', data);

        if (data.success) {
            console.log('✅ SUCCESS! Attendance verified');
        } else {
            console.log('❌ FAILED:', data.message);
        }
    } catch (error) {
        console.error('❌ ERROR:', error.message);
    }
};

testVerifyAPI();
