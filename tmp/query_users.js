const { StreamChat } = require('stream-chat');
const apiKey = 'u6u93yfqurt7';
const apiSecret = 'hzmfjhmxmymyrnemnwy79j2mjdx4vgp7r2a7ngbpymka2cerzgxw45ed8vte95x6';
const client = StreamChat.getInstance(apiKey, apiSecret);

async function run() {
  try {
    const res = await client.queryUsers({ name: { $autocomplete: 'PRAKASH B' } });
    console.log(JSON.stringify(res.users, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
