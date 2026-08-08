# grpchat – HealthChat

A real-time group chat application with a **blood-red health-tracking theme**, rebuilt with React.

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 19 + Vite + CSS Modules     |
| Routing   | React Router v7                   |
| Real-time | Socket.IO (client + Flask server) |
| Backend   | Flask + flask-socketio            |

## Design System (MM-EB88CA8E)

| Token          | Hex       | Role                                       |
|----------------|-----------|--------------------------------------------|
| Blood Red      | `#880808` | Core deep red – primary actions & accents  |
| Dark Crimson   | `#5A0505` | Deep shadow / low-light gradients          |
| Oxblood/Garnet | `#4A0000` | Earthy dark red – surfaces & headers       |
| Bright Alizarin| `#B22222` | Vivid highlight – values & focus rings     |
| Charcoal       | `#111111` | Stark neutral background                   |

## Project Structure

```
grpchat/
├── app.py               # Flask + Socket.IO backend
├── templates/
│   ├── index.html       # Legacy HTML (kept for reference)
│   ├── room.html        # Legacy HTML (kept for reference)
│   └── react/           # Production React build output
└── client/              # React frontend source
    ├── src/
    │   ├── index.css       # Global CSS variables (design tokens)
    │   ├── App.jsx          # Router
    │   ├── pages/
    │   │   ├── HomePage.jsx         # Landing – create room
    │   │   ├── HomePage.module.css
    │   │   ├── RoomPage.jsx         # Chat room
    │   │   └── RoomPage.module.css
    │   └── __tests__/
    │       ├── HomePage.test.jsx
    │       └── RoomPage.test.jsx
    ├── vite.config.js
    └── package.json
```

## Getting Started

### Backend
```bash
pip install flask flask-socketio
python app.py          # starts on http://localhost:1000
```

### Frontend (development)
```bash
cd client
npm install
npm run dev            # Vite dev server with proxy to Flask
```

### Frontend (production build)
```bash
cd client
npm run build          # outputs to templates/react/
```

### Tests
```bash
cd client
npm test
```
