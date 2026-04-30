const { College, User } = require('./models');
const connectDB = require('./config/database');

async function getIds() {
    try {
        await connectDB();

        const college = await College.findOne({ name: 'MIT College of Engineering' });
        const user = await User.findOne({ role: 'SPOCAdmin' });

        console.log('College ID:', college ? college._id : 'Not found');
        console.log('User ID:', user ? user._id : 'Not found');
    } catch (err) {
        console.error(err);
    } finally {
        process.exit(0);
    }
}

getIds();
