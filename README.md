# 🐺 Werewolf — Real-Time Role Randomizer

A production-ready, real-time multiplayer web app for assigning Werewolf roles to players. No account required — create a room, share the code, start the game.

---

## ✨ Features

- **Create / Join rooms** with shareable 6-character codes
- **Real-time sync** via Socket.io (player join/leave, game start)
- **Private role delivery** — each player sees only their own role
- **Balanced role assignment** using Fisher-Yates shuffle + dynamic balancing algorithm
- **Animated role reveal** with card-flip animation + synthesised sound effects
- **Mobile-first** dark theme UI
- **Copy Room Link** button

---

## 🏗 Project Structure

```
werewolf/
├── server/                   # Node.js + Express + Socket.io backend
│   ├── controllers/
│   │   └── roomController.js # REST endpoint (room existence check)
│   ├── models/
│   │   └── Room.js           # In-memory data store
│   ├── services/
│   │   ├── roleService.js    # Role definitions, balancing, Fisher-Yates
│   │   └── roomService.js    # Business logic (create, join, start, reset)
│   ├── sockets/
│   │   └── socketHandler.js  # All Socket.io event handlers
│   ├── utils/
│   │   └── helpers.js        # Utility helpers
│   ├── server.js             # Entry point
│   └── package.json
│
└── client/                   # React + Vite + TailwindCSS frontend
    ├── src/
    │   ├── components/
    │   │   ├── CopyRoomLink.jsx
    │   │   ├── ErrorBanner.jsx
    │   │   ├── MoonBackground.jsx
    │   │   └── PlayerList.jsx
    │   ├── hooks/
    │   │   ├── useSocket.js   # Socket event subscription helper
    │   │   └── useSound.js    # Web Audio API sound effects
    │   ├── pages/
    │   │   ├── HomePage.jsx   # Create / Join room
    │   │   ├── RoomPage.jsx   # Lobby + player list
    │   │   └── RolePage.jsx   # Private animated role reveal
    │   ├── services/
    │   │   └── socket.js      # Singleton Socket.io client
    │   ├── App.jsx            # Root — global state + routing
    │   ├── index.css          # Tailwind + global styles
    │   └── main.jsx
    ├── index.html
    ├── tailwind.config.js
    ├── vite.config.js
    └── package.json
```

---

## 🧠 Role Balancing Algorithm

The `buildRolePool(playerCount)` function in `server/services/roleService.js` dynamically builds a balanced deck:

| Players | Werewolves | Special Roles              |
|---------|-----------|----------------------------|
| 3–6     | 1         | Seer (if 5+)               |
| 7–9     | 2         | Seer + Witch               |
| 10–12   | 3         | Seer + Witch + Hunter      |
| 13+     | ~25%      | All specials, padded with Villagers |

Roles are shuffled with **Fisher-Yates** (unbiased, O(n)) then assigned one-per-player. Each assignment is delivered via `socket.emit` (private) — never broadcast.

### Test Cases

| Players | Wolves | Seer | Witch | Hunter | Villagers |
|---------|--------|------|-------|--------|-----------|
| 4       | 1      | —    | —     | —      | 3         |
| 6       | 1      | 1    | —     | —      | 4         |
| 10      | 3      | 1    | 1     | 1      | 4         |
| 13      | 3      | 1    | 1     | 1      | 7         |

---

## 🚀 Running Locally

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd werewolf
```

### 2. Start the backend
```bash
cd server
cp .env.example .env          # Edit if needed (default: PORT=4000)
npm install
npm run dev                   # Starts with nodemon on :4000
```

### 3. Start the frontend
```bash
cd ../client
cp .env.example .env          # VITE_SERVER_URL=http://localhost:4000
npm install
npm run dev                   # Starts Vite dev server on :5173
```

### 4. Open in browser
```
http://localhost:5173
```

Open multiple tabs to simulate multiple players.

---

## 🧪 Manual Test Scenarios

### 4-player game
Open 4 tabs → each enters a unique nickname → one creates room, others join → host starts → each should see 1 wolf, 3 villagers.

### 6-player game
Same but 6 tabs → expect 1 wolf, 1 seer, 4 villagers.

### 10-player game
Expect 3 wolves, 1 seer, 1 witch, 1 hunter, 4 villagers.

### Player disconnect mid-game
Start game → close one browser tab → remaining players should see the updated player list automatically. Host ownership transfers if the host disconnects.

---

## ☁️ Deployment

### Backend → Render

1. Push `server/` to a GitHub repo (or a monorepo with root at `server/`)
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set:
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment Variables**:
     - `PORT` = `4000` (Render overrides this automatically)
     - `CLIENT_URL` = `https://your-frontend.vercel.app`
4. Deploy. Render gives you a URL like `https://werewolf-server.onrender.com`.

### Frontend → Vercel

1. Push `client/` to GitHub
2. Import into [vercel.com](https://vercel.com)
3. Set **Environment Variable**:
   - `VITE_SERVER_URL` = `https://werewolf-server.onrender.com`
4. Deploy. Done.

> **CORS**: The server reads `CLIENT_URL` from the environment and allows that origin. Update it to match your Vercel URL.

---

## 🔐 Privacy Model

- Roles are assigned server-side and stored in the in-memory `Room.players` Map.
- Each role is delivered with `io.to(socketId).emit("receive_role", { role })` — targeted at a single socket only.
- The server **never broadcasts** role information to the room.
- The client stores the received role in React state — it is never sent back to the server or to other clients.

---

## 🔮 Future Upgrades

- [ ] Persist rooms in MongoDB / Redis
- [ ] Game phases (day vote, night action)
- [ ] Moderator / narrator mode
- [ ] Custom role sets
- [ ] Spectator mode
- [ ] i18n support

---

## 📄 Licence

MIT
