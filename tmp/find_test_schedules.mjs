import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const { Schedule, Trainer, College } = await import('../M-server/models/index.js');

async function findTestSchedules() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const schedules = await Schedule.find({ trainerId: { $ne: null } })
            .limit(5)
            .populate('trainerId', 'trainerId _id')
            .populate('collegeId', 'name _id')
            .lean();

        console.log('--- TEST SCHEDULES ---');
        schedules.forEach(s => {
            console.log(`ID: ${s._id}`);
            console.log(`Trainer (_id): ${s.trainerId?._id}`);
            console.log(`Trainer Code: ${s.trainerId?.trainerId}`);
            console.log(`College: ${s.collegeId?.name} (${s.collegeId?._id})`);
            console.log(`Day Number: ${s.dayNumber}`);
            console.log('----------------------');
        });

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

findTestSchedules();
