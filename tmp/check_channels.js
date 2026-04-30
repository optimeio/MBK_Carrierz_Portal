const { StreamChat } = require('stream-chat');
const apiKey = 'u6u93yfqurt7';
const apiSecret = 'hzmfjhmxmymyrnemnwy79j2mjdx4vgp7r2a7ngbpymka2cerzgxw45ed8vte95x6';
const client = StreamChat.getInstance(apiKey, apiSecret);
const userId = '69a812d6bb1cc06febcdf20c';

async function run() {
  try {
    const channels = await client.queryChannels({ members: { $in: [userId] } }, { last_message_at: -1 });
    const result = channels.map(c => ({
      id: c.id,
      cid: c.cid,
      type: c.type,
      member_count: Object.keys(c.state.members || {}).length,
      members: Object.keys(c.state.members || {}),
      name: c.data.name,
      custom: c.data.customType || c.data.channel_type || c.type,
      last_message: c.state.messages.length > 0 ? c.state.messages[c.state.messages.length - 1].text : 'No messages'
    }));
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

run();
