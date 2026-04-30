const fs = require('fs');
const path = require('path');
const envPath = path.join(__dirname, '.env');

try {
    let content = fs.readFileSync(envPath, 'utf8');
    const newUri = 'mongodb+srv://thesmgroupsnm_db_user:DHeVcBvaQFiht3KV@superadmin.vs44osp.mongodb.net/management_system?retryWrites=true&w=majority';

    if (content.includes('MONGODB_URI=')) {
        content = content.replace(/MONGODB_URI=.*/, `MONGODB_URI=${newUri}`);
    } else {
        content += `\nMONGODB_URI=${newUri}`;
    }

    fs.writeFileSync(envPath, content);
    console.log('Successfully updated .env with new MongoDB URI');
} catch (error) {
    console.error('Error updating .env:', error);
    process.exit(1);
}
