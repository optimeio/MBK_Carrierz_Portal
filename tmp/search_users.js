const mongoose = require('mongoose');
const User = require('./M-server/models/User');
const uri = 'mongodb+srv://master_admin:8ZARAthCf6gLX3Mo@masteradmin.xctbswi.mongodb.net/management_system?retryWrites=true&w=majority';

async function run() {
  try {
    await mongoose.connect(uri);
    const users = await User.find({ name: /PRAKASH B/i });
    console.log(JSON.stringify(users, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
