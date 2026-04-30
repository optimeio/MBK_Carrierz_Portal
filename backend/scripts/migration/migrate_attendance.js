const mongoose = require('mongoose');
const Attendance = require('./models/Attendance');
const Schedule = require('./models/Schedule');
require('dotenv').config();

/**
 * Migration script to add courseId to existing attendance records
 * Run this once after updating the Attendance model
 */
async function migrateAttendance() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get all attendance records without courseId
        const attendanceWithoutCourse = await Attendance.find({ courseId: { $exists: false } })
            .populate({
                path: 'scheduleId',
                populate: {
                    path: 'batchId',
                    populate: 'courseId'
                }
            });

        console.log(`Found ${attendanceWithoutCourse.length} attendance records without courseId`);

        if (attendanceWithoutCourse.length === 0) {
            console.log('✅ All attendance records already have courseId');
            process.exit(0);
        }

        let updated = 0;
        for (const attendance of attendanceWithoutCourse) {
            if (attendance.scheduleId && attendance.scheduleId.batchId && attendance.scheduleId.batchId.courseId) {
                attendance.courseId = attendance.scheduleId.batchId.courseId;
                await attendance.save();
                updated++;
                console.log(`✅ Updated attendance ${attendance.id} with courseId`);
            }
        }

        console.log(`\n✨ Migration complete! Updated ${updated} attendance records`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration error:', error);
        process.exit(1);
    }
}

// Run migration
migrateAttendance();
