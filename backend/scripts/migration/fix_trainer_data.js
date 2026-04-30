const mongoose = require('mongoose');
const { Trainer, Schedule, User, Company, College, Course, Batch } = require('./models');
require('dotenv').config();

const fixTrainer = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const email = 'asdgbcfi@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log(`User with email ${email} not found.`);
            return;
        }

        console.log(`User found: ${user.name} (${user._id})`);

        let trainer = await Trainer.findOne({ user: user._id });

        if (!trainer) {
            console.log('Creating Trainer profile...');
            trainer = await Trainer.create({
                userId: user._id,
                name: user.name,
                email: user.email,
                phone: '1234567890',
                skills: ['React', 'Node.js'],
                status: 'active',
                createdBy: user._id // Self-created for now or admin
            });
            console.log(`Trainer profile created: ${trainer._id}`);
        } else {
            console.log(`Trainer profile exists: ${trainer._id}`);
        }

        // Find necessary associations for schedule
        const company = await Company.findOne() || await Company.create({ name: 'Test Company', email: 'test@company.com', phone: '1234567890' });
        const college = await College.findOne() || await College.create({ name: 'Test College', companyId: company._id, email: 'college@test.com', phone: '1234567890' });
        const course = await Course.findOne() || await Course.create({ title: 'Test Course', companyId: company._id, duration: '3 months' });
        const batch = await Batch.findOne() || await Batch.create({ name: 'Test Batch', companyId: company._id, collegeId: college._id, courseId: course._id });

        // Create a schedule for today
        const today = new Date();
        const schedule = await Schedule.create({
            trainerId: trainer._id,
            companyId: company._id,
            collegeId: college._id,
            courseId: course._id,
            batchId: batch._id,
            dayNumber: 1,
            scheduledDate: today,
            startTime: '10:00',
            endTime: '12:00',
            status: 'scheduled',
            createdBy: user._id
        });

        console.log(`Schedule created for today: ${schedule._id}`);

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

fixTrainer();
