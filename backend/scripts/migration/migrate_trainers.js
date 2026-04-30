const mongoose = require('mongoose');
const Trainer = require('./models/Trainer');
require('dotenv').config();

/**
 * Migration script to update existing trainers with new fields
 * Run this once after updating the Trainer model
 */
async function migrateTrainers() {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Get all trainers without trainerId
        const trainersWithoutId = await Trainer.find({ trainerId: { $exists: false } });
        console.log(`Found ${trainersWithoutId.length} trainers without trainerId`);

        if (trainersWithoutId.length === 0) {
            console.log('✅ All trainers already have trainerId');
            process.exit(0);
        }

        // Update each trainer (this will trigger the pre-save hook)
        for (let i = 0; i < trainersWithoutId.length; i++) {
            const trainer = trainersWithoutId[i];

            // Initialize documents structure if not exists
            if (!trainer.documents) {
                trainer.documents = {
                    aadhar: { verified: false },
                    pan: { verified: false },
                    bank: { verified: false }
                };
            }

            // Initialize stats if not exists
            if (!trainer.stats) {
                trainer.stats = {
                    totalDaysAssigned: 0,
                    totalDaysPresent: 0,
                    totalDaysAbsent: 0,
                    totalDaysLate: 0
                };
            }

            await trainer.save();
            console.log(`✅ Updated trainer ${trainer.id} with trainerId: ${trainer.trainerId}`);
        }

        console.log(`\n✨ Migration complete! Updated ${trainersWithoutId.length} trainers`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration error:', error);
        process.exit(1);
    }
}

// Run migration
migrateTrainers();
