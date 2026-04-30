import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const { Schedule } = await import('../M-server/models/index.js');
const { listTrainerSchedules } = await import('../M-server/modules/schedules/schedules.repository.js');

async function verifyActiveFilter() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // 1. Find a trainer with schedules
        const sampleSchedule = await Schedule.findOne({ trainerId: { $ne: null } });
        if (!sampleSchedule) {
            console.log('No schedules found for testing.');
            return;
        }
        const trainerId = sampleSchedule.trainerId;

        // 2. Count current active schedules
        const initialSchedules = await listTrainerSchedules({ filter: { trainerId } });
        console.log(`Initial active schedules count: ${initialSchedules.length}`);

        // 3. Temporarily deactivate one schedule
        const scheduleToDeactivate = initialSchedules[0];
        console.log(`Deactivating schedule: ${scheduleToDeactivate._id}`);
        
        await Schedule.updateOne({ _id: scheduleToDeactivate._id }, { $set: { isActive: false } });

        // 4. Verify it's gone from listTrainerSchedules
        const updatedSchedules = await listTrainerSchedules({ filter: { trainerId } });
        console.log(`Updated active schedules count: ${updatedSchedules.length}`);

        const isGone = !updatedSchedules.find(s => String(s._id) === String(scheduleToDeactivate._id));
        console.log(`Is the deactivated schedule excluded? ${isGone ? 'YES' : 'NO'}`);

        // 5. Cleanup: Restore it
        await Schedule.updateOne({ _id: scheduleToDeactivate._id }, { $set: { isActive: true } });
        console.log('Restored schedule activity status.');

        if (isGone) {
            console.log('VERIFICATION SUCCESSFUL: listTrainerSchedules respects isActive filter.');
        } else {
            console.log('VERIFICATION FAILED: listTrainerSchedules did not exclude inactive record.');
            process.exit(1);
        }

    } catch (err) {
        console.error(err);
        process.exit(1);
    } finally {
        await mongoose.disconnect();
    }
}

verifyActiveFilter();
