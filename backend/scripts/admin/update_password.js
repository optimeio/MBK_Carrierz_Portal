const db = require('./models');
const bcrypt = require('bcryptjs');

const updatePassword = async () => {
    try {
        await db.sequelize.authenticate();
        const user = await db.User.findOne({ where: { email: 'verified.trainer@test.com' } });
        if (user) {
            const hashedPassword = await bcrypt.hash('newpassword123', 10);
            user.password = hashedPassword;
            await user.save();
            console.log('Password updated successfully');
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

updatePassword();
