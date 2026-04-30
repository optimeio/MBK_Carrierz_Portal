const admin = require('./config/firebaseAdmin');

const checkFirestore = async () => {
    try {
        console.log('Connecting to Firestore...');
        const db = admin.firestore();

        const testCollection = db.collection('test_connection');
        await testCollection.doc('ping').set({
            message: 'Hello Firestore',
            timestamp: admin.firestore.FieldValue.serverTimestamp()
        });

        console.log('Successfully wrote to Firestore!');

        const doc = await testCollection.doc('ping').get();
        console.log('Read back from Firestore:', doc.data());

        console.log('Firestore Connection Verified.');
    } catch (error) {
        console.error('Firestore Connection Error:', error);
    }
};

checkFirestore();
