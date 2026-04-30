const { Company, Course, College } = require('./models');
const connectDB = require('./config/database');

async function seedData() {
    try {
        console.log('Starting seed data...\\n');

        // Connect to MongoDB
        await connectDB();

        // Check if data already exists
        const existingCompanies = await Company.countDocuments();
        const existingCourses = await Course.countDocuments();
        const existingColleges = await College.countDocuments();

        console.log(`Current database state:`);
        console.log(`- Companies: ${existingCompanies}`);
        console.log(`- Courses: ${existingCourses}`);
        console.log(`- Colleges: ${existingColleges}\\n`);

        // Create or Find Companies
        const companyData = [
            { name: 'TechCorp', email: 'contact@techcorp.com', phone: '1234567890', address: '123 Tech St', isActive: true },
            { name: 'DataSystems', email: 'contact@datasystems.com', phone: '0987654321', address: '456 Data Ave', isActive: true },
            { name: 'InnovateInc', email: 'contact@innovate.com', phone: '1122334455', address: '789 Inno Blvd', isActive: true }
        ];

        let companies = [];
        for (const data of companyData) {
            let company = await Company.findOne({ name: data.name });
            if (!company) {
                company = await Company.create(data);
                console.log(`✅ Created company: ${company.name}`);
            } else {
                if (!company.isActive) {
                    company.isActive = true;
                    await company.save();
                }
                console.log(`📌 Found existing company: ${company.name}`);
            }
            companies.push(company);
        }

        // Create Courses for each company
        const courseData = [
            // Company 1 courses
            {
                companyId: companies[0]._id,
                title: 'React Development',
                description: 'Learn modern React development with hooks and best practices',
                duration: 36,
                totalDays: 12,
                isActive: true
            },
            {
                companyId: companies[0]._id,
                title: 'Node.js Backend',
                description: 'Build scalable backend applications with Node.js and Express',
                duration: 36,
                totalDays: 12,
                isActive: true
            },
            // Company 2 courses
            {
                companyId: companies[1]._id,
                title: 'Python for Data Science',
                description: 'Data analysis and machine learning with Python',
                duration: 40,
                totalDays: 12,
                isActive: true
            },
            {
                companyId: companies[1]._id,
                title: 'DevOps Fundamentals',
                description: 'CI/CD, Docker, Kubernetes, and cloud deployment',
                duration: 36,
                totalDays: 12,
                isActive: true
            },
            // Company 3 courses
            {
                companyId: companies[2]._id,
                title: 'Mobile App Development',
                description: 'Build cross-platform mobile apps with React Native',
                duration: 40,
                totalDays: 12,
                isActive: true
            }
        ];

        const courses = [];
        for (const data of courseData) {
            let course = await Course.findOne({ title: data.title, companyId: data.companyId });
            if (!course) {
                course = await Course.create(data);
                console.log(`✅ Created course: ${course.title}`);
            } else {
                console.log(`📌 Found existing course: ${course.title}`);
            }
            courses.push(course);
        }

        // Create Colleges
        const collegeData = [
            {
                name: 'MIT College of Engineering',
                location: 'Cambridge, MA',
                principalName: 'Dr. Sarah Johnson',
                phone: '6171234567',
                email: 'principal@mit.edu',
                website: 'https://mit.edu',
                zone: 'East',
                city: 'Cambridge',
                companyId: companies[0]._id
            },
            {
                name: 'Stanford University',
                location: 'Stanford, CA',
                principalName: 'Dr. Michael Chen',
                phone: '6509876543',
                email: 'principal@stanford.edu',
                website: 'https://stanford.edu',
                zone: 'West',
                city: 'Stanford',
                companyId: companies[1]._id
            },
            {
                name: 'University of Texas',
                location: 'Austin, TX',
                principalName: 'Dr. Emily Rodriguez',
                phone: '5124567890',
                email: 'principal@utexas.edu',
                website: 'https://utexas.edu',
                zone: 'South',
                city: 'Austin',
                companyId: companies[2]._id
            }
        ];

        const colleges = [];
        for (const data of collegeData) {
            let college = await College.findOne({ name: data.name });
            if (!college) {
                college = await College.create(data);
                console.log(`✅ Created college: ${college.name}`);
            } else {
                console.log(`📌 Found existing college: ${college.name}`);
            }
            colleges.push(college);
        }

        console.log('\\n🎉 Seed data completed successfully!');
        console.log(`\\nFinal Summary:`);
        console.log(`- Companies: ${companies.length}`);
        console.log(`- Courses: ${courses.length}`);
        console.log(`- Colleges: ${colleges.length}`);

        return { companies, courses, colleges };

    } catch (error) {
        console.error('❌ Error seeding data:', error);
        throw error;
    }
}

// Run if called directly
if (require.main === module) {
    seedData()
        .then(() => {
            console.log('\\n✅ Seed script completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\\n❌ Seed script failed:', error);
            process.exit(1);
        });
}

module.exports = seedData;
