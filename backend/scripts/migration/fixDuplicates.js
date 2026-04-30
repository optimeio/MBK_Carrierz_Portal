const mongoose = require('mongoose');
const { Schedule, College } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const fixDuplicates = async () => {
    await connectDB();

    const keepId = '692984302951817a9afaeac2';
    const removeId = '692a6ab01a72a6f4f3d50b78';

    console.log(`Migrating schedules from ${removeId} to ${keepId}...`);

    const result = await Schedule.updateMany(
        { collegeId: removeId },
        { $set: { collegeId: keepId } }
    );

    console.log(`Migrated ${result.modifiedCount} schedules.`);

    console.log(`Deleting college ${removeId}...`);
    await College.findByIdAndDelete(removeId);

    console.log('Duplicate college deleted.');
    process.exit();
};

fixDuplicates();
