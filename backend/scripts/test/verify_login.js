const connectDB = require('./config/database');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const verifyLogin = async () => {
    try {
        await connectDB();
        console.log('Connected to DB');

        const email = 'smgroups@gmail.com';
        const password = 'in 2025';

        const user = await User.findOne({ email });
        if (!user) {
            console.log('❌ User not found:', email);
        } else {
            console.log('✅ User found:', user.email);
            console.log('Role:', user.role);
            console.log('Stored Hash:', user.password);

            const isMatch = await bcrypt.compare(password, user.password);
            console.log('Password Match:', isMatch ? '✅ YES' : '❌ NO');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyLogin();
