# MBK Chat — Internal Communication Platform

A production-ready real-time chat system built for education and training platforms. Features role-based messaging, group channels, pinned announcements, file sharing, and a modern dark-mode UI.

## Tech Stack

| Layer           | Technology                        |
| :-------------- | :-------------------------------- |
| **Frontend**    | React 18 (Vite)                   |
| **Backend**     | Node.js + Express                 |
| **Database**    | MongoDB + Mongoose                |
| **Styling**     | Tailwind CSS 3                    |
| **Chat Engine** | Stream Chat + `stream-chat-react` |
| **Icons**       | Lucide React                      |
| **Emoji**       | `emoji-picker-react`              |
| **File Drop**   | `react-dropzone`                  |

## Quick Start

### 1. Configure Environment

**Backend (`M-server/.env`):**

```env
STREAM_CHAT_API_KEY=your_api_key
STREAM_CHAT_API_SECRET=your_api_secret
STREAM_CHAT_ANNOUNCEMENT_CHANNEL_ID=portal-announcements
```

**Frontend (`M-client/.env`):**

```env
VITE_STREAM_CHAT_API_KEY=your_api_key
```

### 2. Install & Run

```bash
# Install dependencies
cd M-server && npm install
cd ../M-client && npm install

# Run the project
# (From root if you have a root script, or separately)
npm run dev
```

## Folder Structure

```text
M-client/
├── src/chat-system/
│   ├── components/
│   │   ├── AnnouncementBanner.jsx   # Pinned announcement strip
│   │   ├── ChatLayout.jsx           # Root layout (Provider + Sidebar + Window)
│   │   ├── ChatWindow.jsx           # Main message area
│   │   ├── MessageComposer.jsx      # Input with emoji/file support
│   │   └── Sidebar.jsx              # Channel list + role navigation
│   ├── hooks/
│   │   └── useChatWorkspace.js      # Auth & Stream init hook
│   └── utils/
│       └── channelMeta.js           # Filtering & Meta helpers
│
M-server/
├── services/
│   └── streamChatService.js         # Backend Stream SDK logic
└── routes/
    └── chatRoutes.js                # Bootstrap & Channel API
```

## User Roles & Permissions

| Action                  | Trainer | SPOC Admin | Super Admin |
| :---------------------- | :-----: | :--------: | :---------: |
| Message SPOC Admin (DM) |   ✅    |     —      |     ✅      |
| Message Trainer (DM)    |   ❌    |     ✅     |     ✅      |
| Create trainer group    |   ❌    |     ✅     |     ✅      |
| Post in announcements   |   ❌    |     ❌     |     ✅      |
| View all channels       |   ❌    |     ❌     |     ✅      |

## Key Features

- **Real-time Messaging**: Powered by Stream Chat WebSockets with typing indicators and presence.
- **File Sharing**: Drag-and-drop support for Images (previews), PDFs, and Documents.
- **Global Announcements**: Super Admin broadcasts appearing as pinned banners for all users.
- **Emoji Reactions**: Integrated emoji picker and native Stream reactions.
- **Dark Mode**: Fully themed SaaS dashboard aesthetic with Tailwind.

## Production Checklist

- [x] Implement robust `connectUser` logic with backend JWT tokens.
- [x] Protect `/api/chat/*` routes with authentication middleware.
- [x] Upsert users automatically during channel creation to prevent "User not found" errors.
- [ ] Set up Stream webhooks for external push notifications.
- [ ] Enable Stream's moderation rules for the announcement channel.
