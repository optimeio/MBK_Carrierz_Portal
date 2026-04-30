const db = require('./models');
const bcrypt = require('bcryptjs');

const verifyHash = async () => {
    try {
        await db.sequelize.authenticate();
        const user = await db.User.findOne({ where: { email: 'verified.trainer@test.com' } });
        if (user) {
            console.log('Stored Hash:', user.password);
            const isMatch = await bcrypt.compare('newpassword123', user.password);
            console.log('Is Match:', isMatch);
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

verifyHash();
