const admin = require('./config/firebaseAdmin');

async function testFirebase() {
    try {
        console.log('Testing Firebase Admin SDK...');
        const listUsersResult = await admin.auth().listUsers(1);
        console.log('Successfully listed users:', listUsersResult.users.length);

        console.log('Testing Firestore...');
        const collections = await admin.firestore().listCollections();
        console.log('Successfully connected to Firestore. Collections:', collections.map(c => c.id));

        console.log('Firebase Admin is working correctly!');
        process.exit(0);
    } catch (error) {
        console.error('Firebase Test Failed:', error);
        process.exit(1);
    }
}

testFirebase();
