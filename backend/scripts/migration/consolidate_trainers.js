const mongoose = require('mongoose');
const { Trainer, Schedule, User } = require('./models');
require('dotenv').config();

const consolidateTrainers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'asdgbcfi@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`User with email ${email} not found.`);
            return;
        }

        console.log(`User found: ${user.name} (${user._id})`);

        // Find all trainer profiles
        const trainers = await Trainer.find({ userId: user._id });
        console.log(`Found ${trainers.length} trainer profiles.`);

        if (trainers.length <= 1) {
            console.log('No duplicates found or only one profile exists.');
            return;
        }

        // Identify the "main" profile (e.g., the one with the most schedules or the oldest)
        // Let's assume the one with ID ending in 359 is the main one (it has 3 schedules)
        const mainProfileId = '6929a92f75b60af882690359';
        const mainProfile = trainers.find(t => t._id.toString() === mainProfileId);

        if (!mainProfile) {
            console.log(`Main profile ${mainProfileId} not found in the list.`);
            // Fallback: use the first one
            // return;
        }

        const targetProfile = mainProfile || trainers[0];
        console.log(`Target Profile: ${targetProfile._id}`);

        for (const t of trainers) {
            if (t._id.toString() === targetProfile._id.toString()) continue;

            console.log(`Processing duplicate profile: ${t._id}`);

            // Move schedules
            const res = await Schedule.updateMany(
                { trainerId: t._id },
                { $set: { trainerId: targetProfile._id } }
            );
            console.log(`- Moved ${res.modifiedCount} schedules to target profile.`);

            // Delete duplicate profile
            await Trainer.deleteOne({ _id: t._id });
            console.log(`- Deleted duplicate profile ${t._id}`);
        }

        console.log('Consolidation complete.');

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

consolidateTrainers();
