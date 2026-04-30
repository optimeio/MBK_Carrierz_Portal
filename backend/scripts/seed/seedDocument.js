const mongoose = require('mongoose');
const { User, Trainer, TrainerDocument } = require('./models');
const connectDB = require('./config/database');

const seedDocument = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const user = await User.findOne({ email: 'barthi904738@gmail.com' });
        if (!user) {
            console.log('User Barthi not found');
            process.exit(1);
        }

        const trainer = await Trainer.findOne({ userId: user._id });
        if (!trainer) {
            console.log('Trainer profile not found');
            process.exit(1);
        }

        // Create a dummy document
        await TrainerDocument.create({
            trainerId: trainer._id,
            documentType: 'aadhar_front',
            fileName: 'dummy_aadhar.jpg',
            filePath: '/uploads/trainer-documents/dummy_aadhar.jpg', // Dummy path
            fileSize: 1024,
            mimeType: 'image/jpeg',
            verificationStatus: 'pending',
            createdAt: new Date()
        });

        console.log('✅ Dummy document created for Barthi');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

seedDocument();
