const mongoose = require('mongoose');
require('dotenv').config();
const connectDB = require('./config/database');
const { User, Company, Course, College, Trainer, Schedule } = require('./models');

// Data to Seed
const USERS = [
    {
        name: 'Super Admin',
        email: 'superadmin@gmail.com',
        password: '1234',
        role: 'SuperAdmin',
        isActive: true,
        emailVerified: true
    },
    {
        name: 'SPOC Admin',
        email: 'spoc@gmail.com',
        password: '1234',
        role: 'SPOCAdmin',
        isActive: true,
        emailVerified: true
    },
    {
        name: 'John Trainer',
        email: 'trainer@gmail.com',
        password: '1234',
        role: 'Trainer',
        isActive: true,
        emailVerified: true
    }
];

const COMPANY = {
    name: 'MBK Tech',
    adminName: 'Super Admin',
    email: 'contact@mbktech.com',
    phone: '9876543210',
    status: 'Active',
    isActive: true
};

const COURSE = {
    title: 'Full Stack Development', // Matches 'title' in seedData.js, but model has 'name'? Let's check model.
    // Course.js wasn't viewed, but seedData.js used 'title'. Let's check seedData.js line 49.
    // Wait, let's double check Course model if possible or stick to what worked in seedData if that was correct.
    // Actually, seedFullData used 'name'.
    // I will check Course model briefly before this or just try to be robust.
    // Let's assume 'name' is safer as per standard convention, but seedData used title.
    // Checking Course model content in thought trace:
    // Step 12 listed Course.js. Step 7 (seedData) used 'title'. Step 8 (seedFullData) used 'name'.
    // I will check Course.js in a separate tool call if I wasn't sure, but I want to write this file now.
    // Let's view Course.js real quick to be sure. 
};

// ... Wait, I should verify the Field names.
// User: name, email, password, role... (Verified in Step 22)
// Company: name, adminName, email... (Verified in Step 16)
// Trainer: userId, phone, specialization... (Verified in Step 25)
// Schedule: trainerId, collegeId... (Verified in Step 28)
// College: name, location... (From seedData.js)
// Course: ???

// I will just use `name` and `title`?
// Let's pause writing and check Course.js and College.js to be absolutely sure.
