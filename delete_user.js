const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

const User = require('./M-server/models/User');
const Student = require('./M-server/models/Student');
const Trainer = require('./M-server/models/Trainer');
const Company = require('./M-server/models/Company');

const emailToDelete = process.argv[2];

if (!emailToDelete) {
    console.error("❌ Please provide the email of the user to delete.");
    console.error("Usage: node delete_user.js <email>");
    process.exit(1);
}

const deleteUser = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error("❌ MONGO_URI not found in env file.");
            process.exit(1);
        }
        console.log(`Connecting to MongoDB...`);
        await mongoose.connect(mongoUri);

        const emailNormalized = emailToDelete.trim().toLowerCase();
        console.log(`Searching for user with email: ${emailNormalized}...`);

        const user = await User.findOne({ email: emailNormalized });
        if (!user) {
            console.log(`❌ User with email "${emailNormalized}" not found.`);
            process.exit(0);
        }

        const userId = user._id;
        console.log(`Found user: ${user.name} (ID: ${userId}, Role: ${user.role})`);

        // Delete associated profiles
        const studentDeleted = await Student.deleteMany({ userId });
        console.log(`🧹 Deleted student profiles: ${studentDeleted.deletedCount}`);

        const trainerDeleted = await Trainer.deleteMany({ userId });
        console.log(`🧹 Deleted trainer profiles: ${trainerDeleted.deletedCount}`);

        const companyDeleted = await Company.deleteMany({ userId });
        console.log(`🧹 Deleted company profiles: ${companyDeleted.deletedCount}`);

        // Delete the main user document
        const userDeleted = await User.deleteOne({ _id: userId });
        console.log(`🧹 Deleted user document: ${userDeleted.deletedCount}`);

        console.log(`✅ Successfully deleted user "${emailNormalized}" and all associated profiles.`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during deletion:', error);
        process.exit(1);
    }
};

deleteUser();
