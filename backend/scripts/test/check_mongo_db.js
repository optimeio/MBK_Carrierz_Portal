const mongoose = require('mongoose');
require('dotenv').config();

const checkDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected Successfully!');

        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('\nCollections in Database:');

        for (const collection of collections) {
            const count = await mongoose.connection.db.collection(collection.name).countDocuments();
            console.log(`- ${collection.name}: ${count} documents`);
        }

        mongoose.connection.close();
    } catch (error) {
        console.error('MongoDB Connection Error:', error.message);
        process.exit(1);
    }
};

checkDB();
