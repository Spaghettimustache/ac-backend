# AC Backend

A simple backend server for the Animal Company item spawner website.

## How it works

```
[Your Website] --POST /spawn--> [This Server] <--GET /poll-- [Game Mod]
```

1. Your website sends spawn requests to this server
2. Server queues them up
3. A game-side mod polls `/poll` every second and executes queued spawns

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /items | Full list of all item IDs |
| POST | /spawn | Queue a spawn (website calls this) |
| POST | /money | Queue a give-money action |
| GET | /poll | Drain the queue (game mod calls this) |
| GET | /health | Server status |

### POST /spawn body
```json
{
  "item_id": "item_dynamite",
  "player_id": "optional",
  "quantity": 1
}
```

## Deploy to Railway (free, always online)

1. Go to https://railway.app and sign up (free)
2. Click "New Project" → "Deploy from GitHub repo"
3. Push this folder to a GitHub repo first, OR use "Deploy from local" with the Railway CLI:
   ```
   npm install -g @railway/cli
   railway login
   railway init
   railway up
   ```
4. Railway gives you a URL like `https://ac-backend-production.up.railway.app`
5. Paste that URL into the Configure button on your website

## Deploy to Render (also free)

1. Go to https://render.com and sign up
2. New → Web Service → connect your GitHub repo
3. Build command: (leave blank)
4. Start command: `node server.js`
5. Free tier keeps it online 24/7

## Run locally

```bash
node server.js
# Server runs on http://localhost:3000
```
