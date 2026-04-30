const db = require('./models');
const bcrypt = require('bcryptjs');

async function quickSeed() {
    try {
        await db.sequelize.authenticate();
        console.log('✅ Database connected');

        // Create Company
        const [company] = await db.Company.findOrCreate({
            where: { name: 'Test Company' },
            defaults: {
                name: 'Test Company',
                description: 'Test company for sync verification',
                isActive: true
            }
        });
        console.log('✅ Company:', company.name);

        // Create Course
        const [course] = await db.Course.findOrCreate({
            where: { name: 'Test Course', companyId: company.id },
            defaults: {
                companyId: company.id,
                name: 'Test Course',
                description: 'Test course for sync verification',
                duration: 40,
                totalDays: 12,
                isActive: true
            }
        });
        console.log('✅ Course:', course.name);

        // Create College
        const [college] = await db.College.findOrCreate({
            where: { name: 'Test College' },
            defaults: {
                name: 'Test College',
                location: 'Test Location',
                principalName: 'Test Principal',
                phone: '1234567890',
                email: 'test@college.edu',
                zone: 'Test',
                city: 'Test City',
                companyId: company.id
            }
        });
        console.log('✅ College:', college.name);

        // Create Trainer User
        const hashedPassword = await bcrypt.hash('password123', 10);
        const [trainerUser] = await db.User.findOrCreate({
            where: { email: 'testtrainer@example.com' },
            defaults: {
                name: 'Test Trainer',
                email: 'testtrainer@example.com',
                password: hashedPassword,
                role: 'Trainer',
                isActive: true
            }
        });
        console.log('✅ Trainer User:', trainerUser.email);

        // Create Trainer Profile
        const [trainer] = await db.Trainer.findOrCreate({
            where: { userId: trainerUser.id },
            defaults: {
                userId: trainerUser.id,
                phone: '9876543210',
                specialization: 'Testing',
                verificationStatus: 'Verified'
            }
        });
        console.log('✅ Trainer Profile:', trainer.id);

        // Create Schedule
        const [schedule] = await db.Schedule.findOrCreate({
            where: {
                trainerId: trainer.id,
                collegeId: college.id,
                dayNumber: 1
            },
            defaults: {
                trainerId: trainer.id,
                companyId: company.id,
                courseId: course.id,
                collegeId: college.id,
                dayNumber: 1,
                scheduledDate: new Date().toISOString().split('T')[0],
                startTime: '09:00:00',
                endTime: '17:00:00',
                subject: 'Test Subject',
                status: 'scheduled'
            }
        });
        console.log('✅ Schedule:', schedule.id);

        console.log('\n🎉 Test data ready!');
        console.log('\nTrainer Login:');
        console.log('  Email: testtrainer@example.com');
        console.log('  Password: password123');
        console.log('\nSPOC Admin Login:');
        console.log('  Email: spoc@gmail.com');
        console.log('  Password: 1234');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

quickSeed();
