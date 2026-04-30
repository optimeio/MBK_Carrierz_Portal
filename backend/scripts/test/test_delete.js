// Test script for delete endpoints
// Run with: node test_delete.js

const API_BASE = 'http://localhost:5001/api';

// Get your actual JWT token from localStorage in the browser
const TOKEN = 'YOUR_JWT_TOKEN_HERE';

async function testCourseDelete(courseId) {
    console.log('\n=== Testing Course Delete ===');
    console.log('Course ID:', courseId);

    try {
        const response = await fetch(`${API_BASE}/courses/${courseId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', data);

        if (response.ok) {
            console.log('✅ Course delete SUCCESS');
        } else {
            console.log('❌ Course delete FAILED');
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

async function testCollegeDelete(collegeId) {
    console.log('\n=== Testing College Delete ===');
    console.log('College ID:', collegeId);

    try {
        const response = await fetch(`${API_BASE}/colleges/${collegeId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', data);

        if (response.ok) {
            console.log('✅ College delete SUCCESS');
        } else {
            console.log('❌ College delete FAILED');
        }
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

// Instructions
console.log('===========================================');
console.log('DELETE ENDPOINT TEST SCRIPT');
console.log('===========================================');
console.log('\nInstructions:');
console.log('1. Get your JWT token from browser localStorage');
console.log('2. Replace TOKEN variable above');
console.log('3. Get a course/college ID to test');
console.log('4. Uncomment the test function below');
console.log('5. Run: node test_delete.js');
console.log('\n===========================================\n');

// Uncomment to test (replace with actual IDs):
// testCourseDelete('your_course_id_here');
// testCollegeDelete('your_college_id_here');
