const db = require('./models');

const checkData = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('DB connected.');

        const users = await db.User.findAll();
        console.log('Users:', users.map(u => ({ id: u.id, email: u.email, role: u.role })));

        const companies = await db.Company.findAll();
        console.log('Companies:', companies.map(c => ({ id: c.id, name: c.name, userId: c.userId })));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        process.exit();
    }
};

checkData();
