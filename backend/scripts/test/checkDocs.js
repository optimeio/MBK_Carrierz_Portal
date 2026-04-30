const mongoose = require('mongoose');
const { TrainerDocument } = require('./models');
const connectDB = require('./config/database');

const checkDocuments = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const documents = await TrainerDocument.find({});
        console.log(`Found ${documents.length} documents.`);

        documents.forEach(doc => {
            console.log(`Doc ID: ${doc._id}`);
            console.log(`  Type: ${doc.documentType}`);
            console.log(`  Status: '${doc.verificationStatus}'`); // Quote to check for whitespace/case
            console.log(`  Trainer: ${doc.trainerId}`);
            console.log('---');
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkDocuments();
