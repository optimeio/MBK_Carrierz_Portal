const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');
const mongoose = require('mongoose');
const User = require('../models/User');
const Trainer = require('../models/Trainer');
require('dotenv').config();

const API_URL = 'http://localhost:5001/api'; // Using port 5001 (standard dev port)

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (error) {
        console.error('DB Connection Error:', error);
        process.exit(1);
    }
};

const createUsers = async () => {
    // 1. Create Super Admin
    const adminEmail = 'superadmin_test@example.com';
    await User.deleteOne({ email: adminEmail });

    const admin = new User({
        name: 'Super Admin Test',
        email: adminEmail,
        password: 'password123',
        role: 'SuperAdmin',
        emailVerified: true
    });
    await admin.save();
    console.log('Super Admin created:', admin._id);

    // 2. Create Trainer
    const trainerEmail = 'trainer_test@example.com';
    await User.deleteOne({ email: trainerEmail });
    await Trainer.deleteOne({ userId: { $exists: true } }); // Cleanup might be too aggressive, but ok for test DB

    const trainerUser = new User({
        name: 'Trainer Test',
        email: trainerEmail,
        password: 'password123',
        role: 'Trainer',
        emailVerified: true
    });
    await trainerUser.save();

    const trainerProfile = new Trainer({
        userId: trainerUser._id,
        name: 'Trainer Test Profile',
        email: trainerEmail,
        phone: '1234567890'
    });
    await trainerProfile.save();
    console.log('Trainer created:', trainerProfile._id);

    return { admin, trainerProfile };
};

const testUpload = async () => {
    await connectDB();
    const { admin, trainerProfile } = await createUsers();

    try {
        // Login as Super Admin
        console.log('Logging in as Super Admin...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'superadmin_test@example.com',
            password: 'password123'
        });
        const token = loginRes.data.accessToken;
        console.log('Logged in. Token:', token.substring(0, 20) + '...');

        // Create dummy file
        const filePath = path.join(__dirname, 'admin-upload.pdf');
        fs.writeFileSync(filePath, 'Dummy PDF Content');

        // Upload Document for Trainer
        console.log('Uploading document for Trainer ID:', trainerProfile._id);
        const formData = new FormData();
        formData.append('document', fs.createReadStream(filePath));
        formData.append('documentType', 'resume');
        formData.append('targetTrainerId', trainerProfile._id.toString());

        const uploadRes = await axios.post(`${API_URL}/trainer-documents/upload`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('Upload Response:', uploadRes.data);

        // Verify in DB
        const updatedTrainer = await Trainer.findById(trainerProfile._id);
        console.log('Updated Trainer Resume Path:', updatedTrainer.documents.resume.file);

        if (updatedTrainer.documents.resume.file && updatedTrainer.documents.resume.file.includes('admin-upload')) {
            console.log('SUCCESS: Document updated by Super Admin.');
        } else {
            console.log('FAILURE: Document path not updated correctly.');
        }

        // Cleanup
        fs.unlinkSync(filePath);
        console.log('Test Finished.');
        process.exit(0);

    } catch (error) {
        console.error('Test Failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
            console.error('Headers:', error.response.headers);
        } else {
            console.error('Error Message:', error.message);
        }
        process.exit(1);
    }
};

testUpload();
