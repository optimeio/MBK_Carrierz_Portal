const mongoose = require('mongoose');
const { Trainer, User } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const checkTrainers = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const trainers = await Trainer.find({}).populate('userId');
        console.log(`Found ${trainers.length} trainers`);

        trainers.forEach(t => {
            console.log('--------------------------------');
            console.log(`Trainer ID: ${t._id}`);
            if (t.userId) {
                console.log(`User Name: ${t.userId.name}`);
                console.log(`User Email: ${t.userId.email}`);
                console.log(`User Role: ${t.userId.role}`);
            } else {
                console.log('User: NULL (Orphaned Trainer Record)');
            }
            console.log(`Phone: ${t.phone}`);
            console.log(`Status: ${t.verificationStatus}`);
        });

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkTrainers();
