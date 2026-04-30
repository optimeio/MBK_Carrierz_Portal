const mongoose = require('mongoose');
require('dotenv').config();
const { User, Trainer, Schedule } = require('./models');

const checkTrainer = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const trainers = await Trainer.find().populate('userId');
        console.log(`Found ${trainers.length} trainers.`);

        for (const trainer of trainers) {
            console.log('Trainer Object:', JSON.stringify(trainer, null, 2));
            if (trainer.userId) {
                console.log(`Trainer: ${trainer.userId.name} (${trainer.userId.email})`);
            } else {
                console.log(`Trainer: ${trainer._id} (No User linked)`);
            }
            const schedules = await Schedule.find({ trainerId: trainer._id });
            console.log(`  - Schedules: ${schedules.length}`);
            if (schedules.length > 0) {
                console.log(`  - First Schedule: ${schedules[0].date} (Status: ${schedules[0].status})`);
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkTrainer();
