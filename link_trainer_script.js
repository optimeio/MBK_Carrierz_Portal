const mongoose = require('mongoose');
const { College, Trainer, User, Company } = require('./models');
const connectDB = require('./config/database');
require('dotenv').config({ path: './.env' });

const linkTrainer = async () => {
    try {
        await connectDB();
        console.log('Database connected.');

        // 1. Find the College
        const college = await College.findOne({ name: 'Backend Test College' });
        if (!college) {
            console.error('❌ College "Backend Test College" not found. Run verify_backend_creation.js first.');
            process.exit(1);
        }
        console.log(`Found College: ${college.name} (${college._id})`);

        // 2. Find the Trainer
        // Trying to find 'Verified Trainer' created by seedUser.js
        let trainerUser = await User.findOne({ email: 'verified.trainer@test.com' });

        if (!trainerUser) {
            console.log('User "verified.trainer@test.com" not found. Creating it...');
            const bcrypt = require('bcryptjs');
            const hashedPassword = await bcrypt.hash('newpassword123', 10);

            trainerUser = await User.create({
                name: 'Verified Trainer',
                email: 'verified.trainer@test.com',
                password: hashedPassword,
                role: 'Trainer',
                isActive: true,
                emailVerified: true
            });
            console.log('✅ Trainer user created: verified.trainer@test.com / newpassword123');

            await Trainer.create({
                userId: trainerUser._id,
                verificationStatus: 'verified',
                phone: '1234567890',
                specialization: 'Full Stack'
            });
            console.log('✅ Trainer profile created.');
        }

        const trainer = await Trainer.findOne({ userId: trainerUser._id });
        if (!trainer) {
            console.log('Trainer profile not found for user. Creating it...');
            await Trainer.create({
                userId: trainerUser._id,
                verificationStatus: 'verified',
                phone: '1234567890',
                specialization: 'Full Stack'
            });
            console.log('✅ Trainer profile created.');
        }
        console.log(`Found Trainer: ${trainerUser.name} (${trainer ? trainer._id : 'just created'})`);

        // Re-fetch trainer to be sure
        const finalTrainer = await Trainer.findOne({ userId: trainerUser._id });

        if (!college.trainers.includes(finalTrainer._id)) {
            college.trainers.push(finalTrainer._id);
            await college.save();
            console.log('✅ Trainer linked to College successfully.');
        } else {
            console.log('ℹ️ Trainer already linked to College.');
        }

        // 4. Ensure SPOC Admin manages this company/college
        // The college was created by SuperAdmin in the previous step, so it has companyId of "Backend Test Company"
        // The SPOC Admin (spoc@gmail.com) is linked to "SPOC Admin" user.
        // We need to make sure SPOC Admin can see this college.
        // Usually SPOC Admin is capable of managing any college under their Company.
        // Let's check who the SPOC Admin is.
        const spocUser = await User.findOne({ email: 'spoc@gmail.com' });
        if (spocUser) {
            console.log(`Found SPOC User: ${spocUser.name} (${spocUser._id})`);
            // Check if there is a Company associated with this SPOC?
            // "Backend Test Company" was created by SuperAdmin. 
            // The SPOC Dashboard filters colleges by `companyId`.
            // So for `spoc@gmail.com` to see "Backend Test College", `spoc@gmail.com` must be the admin of "Backend Test Company"
            // OR "Backend Test Company" must be the company associated with `spoc@gmail.com`.

            // Let's check "Backend Test Company"
            const company = await Company.findById(college.companyId);
            console.log(`College belongs to Company: ${company.name} (${company._id})`);

            // We should arguably update the company to set `spoc@gmail.com` as its user, or creating a new company for SPOC is harder.
            // EASIEST FIX: Set "Backend Test Company" userId to spocUser._id

            company.userId = spocUser._id; // Ensure SPOC user owns this company
            await company.save();
            console.log(`✅ Updated "Backend Test Company" to be owned by SPOC Admin (${spocUser.email})`);
        } else {
            console.error('❌ SPOC User not found.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Error linking trainer:', error);
        process.exit(1);
    }
};

linkTrainer();
