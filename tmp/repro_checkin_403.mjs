import axios from 'axios';

async function reproCheckIn() {
    const baseUrl = 'http://localhost:5000/api';
    const isFailMode = process.argv.includes('--fail-trainer');
    
    // Using values from find_test_schedules.mjs
    const payload = {
        scheduleId: '69c1516adb924a86407e65c2',
        trainerId: isFailMode ? '69b3b66eb27ff620100edb2c' : '69a812d6bb1cc06febcdf20e', // Mismatched if fail mode
        collegeId: '69c15169db924a86407e65b6',
        dayNumber: 2,
        checkInTime: '09:00',
        latitude: 12.9716,
        longitude: 77.5946
    };

    console.log(`--- REPRODUCING CHECK-IN (${isFailMode ? 'FAIL MODE' : 'SUCCESS MODE'}) ---`);
    console.log('Payload:', JSON.stringify(payload, null, 2));

    try {
        const response = await axios.post(`${baseUrl}/attendance/check-in`, payload, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        console.log('Status:', response.status);
    } catch (err) {
        console.log('Status:', err.response?.status);
        console.log('Error Message:', err.response?.data?.message);
        console.log('Full Error Data:', JSON.stringify(err.response?.data, null, 2));
    }
}

reproCheckIn();
