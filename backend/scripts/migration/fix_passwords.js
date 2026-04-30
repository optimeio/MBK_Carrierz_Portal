const { User } = require('./models');
const connectDB = require('./config/database');
const bcrypt = require('bcryptjs');

async function fixPasswords() {
    try {
        await connectDB();
        console.log('Database connected');

        const usersToFix = [
            { email: 'user@gmail.com', password: 'password' },
            { email: 'company@gmail.com', password: 'password' },
            { email: 'demo@trainer.com', password: '1234' }
        ];

        for (const u of usersToFix) {
            const user = await User.findOne({ email: u.email });
            if (user) {
                const hashedPassword = await bcrypt.hash(u.password, 10);
                user.password = hashedPassword;
                user.emailVerified = true;
                await user.save();
                console.log(`✅ Updated password and verified email for ${u.email}`);
            } else {
                console.log(`❌ User ${u.email} not found`);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

fixPasswords();
