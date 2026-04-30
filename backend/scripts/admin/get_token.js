const db = require('./models');

const getToken = async () => {
    try {
        await db.sequelize.authenticate();
        const user = await db.User.findOne({ where: { email: 'verified.trainer@test.com' } });
        if (user) {
            console.log('Reset Token:', user.resetPasswordToken);
        } else {
            console.log('User not found');
        }
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

getToken();
