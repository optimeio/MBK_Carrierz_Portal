const mongoose = require('mongoose');
const { User, Trainer } = require('./models');
require('dotenv').config({ path: './backend/.env' });
const connectDB = require('./config/database');

const checkTrainers = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const trainers = await Trainer.find({});
        console.log(`Found ${trainers.length} trainers in Trainer collection.`);

        for (const t of trainers) {
            console.log(`Trainer ID: ${t._id}, User ID: ${t.userId}`);
            const user = await User.findById(t.userId);
            if (user) {
                console.log(`  -> User found: ${user.name}, Role: ${user.role}, Email: ${user.email}`);
            } else {
                console.log(`  -> User NOT found for ID: ${t.userId}`);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkTrainers();
