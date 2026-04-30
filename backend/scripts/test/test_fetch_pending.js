const axios = require('axios');

const testFetchPending = async () => {
    try {
        const response = await axios.get('http://localhost:5001/api/attendance/pending');
        console.log('Success:', response.data.success);
        console.log('Count:', response.data.data.length);
        if (response.data.data.length > 0) {
            const first = response.data.data[0];
            console.log('First Record ID:', first._id);
            console.log('Trainer Name:', first.trainerId?.userId?.name);
            console.log('College Name:', first.collegeId?.name);
            console.log('Verification Status:', first.verificationStatus);
        }
    } catch (error) {
        console.error('Error:', error.message);
    }
};

testFetchPending();
