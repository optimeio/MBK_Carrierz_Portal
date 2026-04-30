const mongoose = require('mongoose');
const { Trainer, Schedule, User } = require('./models');
require('dotenv').config();

const checkTrainer = async () => {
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

        // Find all potential trainer profiles
        const trainersByUser = await Trainer.find({ user: user._id });
        const trainersByUserId = await Trainer.find({ userId: user._id });

        console.log(`Found ${trainersByUser.length} trainers by 'user' field`);
        console.log(`Found ${trainersByUserId.length} trainers by 'userId' field`);

        const allTrainers = [...trainersByUser, ...trainersByUserId];
        // Deduplicate by ID
        const uniqueTrainers = Array.from(new Map(allTrainers.map(t => [t._id.toString(), t])).values());

        console.log(`Total unique trainer profiles: ${uniqueTrainers.length}`);

        for (const t of uniqueTrainers) {
            console.log(`\nChecking Trainer ID: ${t._id}`);
            console.log(`- user field: ${t.user}`);
            console.log(`- userId field: ${t.userId}`);

            const schedules = await Schedule.find({ trainerId: t._id });
            console.log(`- Found ${schedules.length} schedules`);
            schedules.forEach(s => {
                console.log(`  -- Date: ${s.scheduledDate}, Status: ${s.status}`);
            });
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkTrainer();
