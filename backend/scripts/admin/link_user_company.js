const db = require('./models');

const linkUserCompany = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('DB connected.');

        const user = await db.User.findOne({ where: { email: 'company@test.com' } });
        const company = await db.Company.findOne({ where: { name: 'Test Company' } });

        if (user && company) {
            console.log(`Linking Company ${company.id} to User ${user.id}...`);
            company.userId = user.id;
            await company.save();
            console.log('Link successful.');
        } else {
            console.log('User or Company not found.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

linkUserCompany();
