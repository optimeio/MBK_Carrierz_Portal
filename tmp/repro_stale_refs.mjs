import mongoose from 'mongoose';

const MONGO_URI = 'mongodb+srv://master_admin:8ZARAthCf6gLX3Mo@masteradmin.xctbswi.mongodb.net/management_system?retryWrites=true&w=majority';

async function reproduce() {
    try {
        const { Schedule, Attendance, Trainer, User } = (await import('../M-server/models/index.js')).default;
        await mongoose.connect(MONGO_URI);

        console.log('--- Reproduction Step 1: Create Schedule & Attendance ---');
        // Use an existing trainer for consistency
        const trainer = await Trainer.findOne({ trainerId: /TC/i });
        if (!trainer) throw new Error('Trainer not found');

        const schedule = await Schedule.create({
            trainerId: trainer._id,
            collegeId: new mongoose.Types.ObjectId(), // dummy
            courseId: new mongoose.Types.ObjectId(), // dummy
            companyId: new mongoose.Types.ObjectId(), // dummy
            scheduledDate: new Date('2026-03-27'),
            startTime: '09:00',
            endTime: '17:00',
            status: 'scheduled',
            isActive: true
        });

        const attendance = await Attendance.create({
            scheduleId: schedule._id,
            trainerId: trainer._id,
            status: 'check-in',
            verificationStatus: 'pending'
        });

        console.log('Created Schedule:', schedule._id);
        console.log('Created Attendance:', attendance._id);

        console.log('--- Reproduction Step 2: Delete Schedule (Legacy) ---');
        // Simulate legacy delete (only deletes schedule)
        await Schedule.deleteOne({ _id: schedule._id });
        console.log('Schedule deleted.');

        const orphanedAttendance = await Attendance.findOne({ scheduleId: schedule._id });
        console.log('Orphaned Attendance Status:', orphanedAttendance?.status || 'Missing');
        
        if (orphanedAttendance && orphanedAttendance.status !== 'cancelled') {
            console.log('ISSUE REPRODUCED: Attendance record remains actionable after schedule delete.');
        }

        // Cleanup
        await Attendance.deleteOne({ _id: attendance._id });
        console.log('Cleanup done.');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

reproduce();
