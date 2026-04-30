const { User } = require('./models');
const connectDB = require('./config/database');

async function checkUsers() {
    try {
        await connectDB();
        console.log('✅ Connected to MongoDB\n');

        const users = await User.find({});
        console.log(`Found ${users.length} users:\n`);

        users.forEach((user, index) => {
            console.log(`${index + 1}. ${user.name}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role}`);
            console.log(`   Email Verified: ${user.emailVerified}`);
            console.log(`   Active: ${user.isActive}`);
            console.log(`   Password Hash: ${user.password.substring(0, 20)}...`);
            console.log('');
        });

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkUsers();
