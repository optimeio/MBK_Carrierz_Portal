const db = require('./models');

const syncAndLink = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('DB connected.');

        // Sync with alter: true to add the new column
        await db.sequelize.sync({ alter: true });
        console.log('DB synced (alter: true).');

        // Link existing Company to User
        const user = await db.User.findOne({ where: { email: 'company@test.com' } });
        const company = await db.Company.findOne({ where: { name: 'Test Company' } });

        if (user && company) {
            company.userId = user.id;
            await company.save();
            console.log(`Linked Company '${company.name}' to User '${user.email}'.`);
        } else {
            console.log('User or Company not found for linking.');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

syncAndLink();
