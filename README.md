# SatFlow — Bitcoin Business Platform

> The complete Bitcoin business platform. Payments, invoicing, UTXO management, and more.

## 📂 Folder Structure

```
satflow/
├── public/              ← FRONTEND (hosted on Netlify)
│   └── index.html       ← Main app (all features)
├── backend/             ← BACKEND (hosted on Railway)
│   ├── src/
│   │   ├── index.js     ← Express server
│   │   ├── routes/      ← API endpoints
│   │   ├── middleware/  ← JWT auth
│   │   └── utils/       ← Database setup
│   ├── package.json
│   └── .env.example     ← Copy to .env
├── netlify.toml         ← Netlify config
├── railway.toml         ← Railway config
└── .gitignore
```

## 🚀 Deploy

### Frontend → Netlify
1. Push this repo to GitHub
2. Connect to Netlify
3. It auto-reads `netlify.toml` — publishes the `public/` folder
4. Done ✅

### Backend → Railway
1. Go to railway.app
2. New Project → Deploy from GitHub
3. Select this repo
4. Set environment variables:
   - `JWT_SECRET` → click Generate
   - `OWNER_BTC_ADDRESS` → your Bitcoin address
5. Done ✅

## 🔗 Connect Frontend to Backend
1. Open your live Netlify site
2. Go to Settings tab
3. Paste your Railway URL in the API URL field
4. Click Save

## 💎 Plans
- Free: $0
- Starter: $19/mo (0.00029 BTC)
- Growth: $49/mo (0.00075 BTC)
- Enterprise: $149/mo (0.0023 BTC)
