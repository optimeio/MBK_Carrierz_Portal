const mongoose = require('mongoose');
const { Trainer, User } = require('./models');
require('dotenv').config();

const checkDocs = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const email = 'barthi904738@gmail.com';
        const user = await User.findOne({ email });

        if (!user) {
            console.log('User not found:', email);
            return;
        }
        console.log('User found:', user._id);

        const trainer = await Trainer.findOne({ userId: user._id });
        if (!trainer) {
            console.log('Trainer not found for user:', user._id);
            return;
        }

        console.log('Trainer found:', trainer._id);
        console.log('Documents:', JSON.stringify(trainer.documents, null, 2));

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
    }
};

checkDocs();
