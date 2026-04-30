const db = require('./models');
const bcrypt = require('bcryptjs');

const seedFullData = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Database connection established successfully.');
        await db.sequelize.sync();

        // 1. Create Company
        const [companyUser] = await db.User.findOrCreate({
            where: { email: 'company@test.com' },
            defaults: {
                name: 'Test Company Admin',
                email: 'company@test.com',
                password: await bcrypt.hash('1234', 10),
                role: 'SPOCAdmin',
                isActive: true,
                emailVerified: true
            }
        });

        const [company] = await db.Company.findOrCreate({
            where: { name: 'Test Company' },
            defaults: {
                adminName: 'Test Company Admin',
                email: 'company@test.com',
                phone: '1234567890',
                plan: 'Enterprise',
                status: 'Active',
                userId: companyUser.id
            }
        });
        console.log('Company created:', company.name);

        // 2. Create Course
        const [course] = await db.Course.findOrCreate({
            where: { name: 'Full Stack Development' },
            defaults: {
                companyId: company.id,
                description: 'MERN Stack',
                duration: '3 months',
                status: 'Active'
            }
        });
        console.log('Course created:', course.name);

        // 3. Create College
        const [college] = await db.College.findOrCreate({
            where: { name: 'Test Engineering College' },
            defaults: {
                companyId: company.id,
                location: 'Test City',
                principalName: 'Dr. Principal',
                phone: '9876543210',
                email: 'college@test.com',
                zone: 'North',
                city: 'Delhi'
            }
        });
        console.log('College created:', college.name);

        // 4. Create Trainer
        const [trainerUser] = await db.User.findOrCreate({
            where: { email: 'trainer@test.com' },
            defaults: {
                name: 'Test Trainer',
                email: 'trainer@test.com',
                password: await bcrypt.hash('1234', 10),
                role: 'Trainer',
                isActive: true,
                emailVerified: true
            }
        });

        const [trainer] = await db.Trainer.findOrCreate({
            where: { userId: trainerUser.id },
            defaults: {
                phone: '5555555555',
                specialization: 'Web Dev',
                verificationStatus: 'Verified'
            }
        });
        console.log('Trainer created:', trainerUser.name);

        // 5. Create Schedule (Day 1)
        const [schedule] = await db.Schedule.findOrCreate({
            where: {
                collegeId: college.id,
                dayNumber: 1
            },
            defaults: {
                trainerId: trainer.id,
                companyId: company.id,
                courseId: course.id,
                scheduledDate: new Date(),
                startTime: '09:00',
                endTime: '17:00',
                subject: 'Introduction to React',
                status: 'Scheduled',
                createdBy: companyUser.id
            }
        });
        console.log('Schedule created for Day 1');

        // 6. Create Attendance (Pending)
        const [attendance] = await db.Attendance.findOrCreate({
            where: { scheduleId: schedule.id },
            defaults: {
                trainerId: trainer.id,
                collegeId: college.id,
                dayNumber: 1,
                date: new Date(),
                checkInTime: '09:00',
                status: 'Present',
                verificationStatus: 'pending',
                studentsPresent: 45,
                studentsAbsent: 5,
                uploadedBy: 'trainer',
                isManualEntry: false
            }
        });
        console.log('Attendance created (Pending verification)');

        console.log('\n--- DATA SEEDED SUCCESSFULLY ---');
        console.log(`College ID: ${college.id}`);
        console.log(`Use this URL to view in Super Admin: /companies/college/${college.id}`);

        process.exit(0);
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedFullData();
