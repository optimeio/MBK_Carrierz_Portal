const { User, Trainer } = require('./models');
const connectDB = require('./config/database');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './backend/.env' });

const seedUser = async () => {
    try {
        await connectDB();
        console.log('Database connection established successfully.');

        const hashedPassword = await bcrypt.hash('password', 10);

        // SuperAdmin
        let user = await User.findOne({ email: 'smgroups@gmail.com' });
        // Do NOT hash manually, let pre-save hook do it
        const superAdminPassword = 'in 2025';

        if (!user) {
            // Check if old default user exists and update it, or create new
            const oldUser = await User.findOne({ email: 'user@gmail.com' });
            if (oldUser) {
                oldUser.email = 'smgroups@gmail.com';
                oldUser.password = superAdminPassword;
                await oldUser.save();
                console.log('✅ Default user updated to: smgroups@gmail.com / in 2025');
            } else {
                user = await User.create({
                    name: 'Super Admin',
                    email: 'smgroups@gmail.com',
                    password: superAdminPassword,
                    role: 'SuperAdmin',
                    isActive: true,
                    emailVerified: true
                });
                console.log('✅ Super Admin created: smgroups@gmail.com / in 2025');
            }
        } else {
            // Always update password to ensure it matches
            user.password = superAdminPassword;
            await user.save();
            console.log('✅ Super Admin password updated: smgroups@gmail.com / in 2025');
        }

        // Company Admin (SPOCAdmin)
        let companyUser = await User.findOne({ email: 'spoc@gmail.com' });
        const spocPassword = '2025';

        if (!companyUser) {
            const oldCompanyUser = await User.findOne({ email: 'company@gmail.com' });
            if (oldCompanyUser) {
                oldCompanyUser.email = 'spoc@gmail.com';
                oldCompanyUser.password = spocPassword;
                await oldCompanyUser.save();
                console.log('✅ Company user updated to: spoc@gmail.com / 2025');
            } else {
                companyUser = await User.create({
                    name: 'SPOC Admin',
                    email: 'spoc@gmail.com',
                    password: spocPassword,
                    role: 'SPOCAdmin',
                    isActive: true,
                    emailVerified: true
                });
                console.log('✅ SPOC Admin created: spoc@gmail.com / 2025');
            }
        } else {
            companyUser.password = spocPassword;
            await companyUser.save();
            console.log('✅ SPOC Admin password updated: spoc@gmail.com / 2025');
        }

        // Trainer Barthi
        let barthiUser = await User.findOne({ email: 'barthi904738@gmail.com' });
        const barthiPassword = '120702';

        if (!barthiUser) {
            barthiUser = await User.create({
                name: 'Barthi',
                email: 'barthi904738@gmail.com',
                password: barthiPassword,
                role: 'Trainer',
                isActive: true,
                emailVerified: true
            });
            console.log('✅ Trainer Barthi created: barthi904738@gmail.com / 120702');

            await Trainer.create({
                userId: barthiUser._id,
                verificationStatus: 'verified',
                phone: '9047380000',
                specialization: 'General'
            });
            console.log('✅ Trainer Barthi profile created.');
        } else {
            barthiUser.password = barthiPassword;
            await barthiUser.save();
            console.log('✅ Trainer Barthi password updated: barthi904738@gmail.com / 120702');

            const trainerRecord = await Trainer.findOne({ userId: barthiUser._id });
            if (!trainerRecord) {
                await Trainer.create({
                    userId: barthiUser._id,
                    verificationStatus: 'verified',
                    phone: '9047380000',
                    specialization: 'General'
                });
                console.log('✅ Trainer Barthi profile created (missing).');
            }
        }

        // Trainer
        let trainerUser = await User.findOne({ email: 'verified.trainer@test.com' });
        const trainerPassword = 'newpassword123';

        if (!trainerUser) {
            trainerUser = await User.create({
                name: 'Verified Trainer',
                email: 'verified.trainer@test.com',
                password: trainerPassword,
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
        } else {
            trainerUser.password = trainerPassword;
            await trainerUser.save();
            console.log('✅ Trainer user updated: verified.trainer@test.com / newpassword123');

            const trainerRecord = await Trainer.findOne({ userId: trainerUser._id });
            if (!trainerRecord) {
                await Trainer.create({
                    userId: trainerUser._id,
                    verificationStatus: 'verified',
                    phone: '1234567890',
                    specialization: 'Full Stack'
                });
                console.log('✅ Trainer profile created (missing).');
            }
        }

        console.log('\n🎉 All test users created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Unable to seed user:', error);
        process.exit(1);
    }
};

seedUser();
