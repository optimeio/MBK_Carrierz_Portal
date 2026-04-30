const mongoose = require('mongoose');
const { College } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config();

const listColleges = async () => {
    await connectDB();
    const colleges = await College.find({}).populate('companyId', 'name');
    console.log('--- College List ---');
    colleges.forEach(c => {
        console.log(`ID: ${c._id}, Name: ${c.name}, Company: ${c.companyId?.name || c.companyId}`);
    });
    console.log(`Total Colleges: ${colleges.length}`);
    process.exit();
};

listColleges();
