# ✂️ Barber HQ — Setup & Deployment

## Three separate links, one system

| Who | Link | Login |
|-----|------|-------|
| Staff (Barbers) | `your-domain.com/barber` | No login — open access |
| Owner | `your-domain.com/owner` | Owner PIN: `1234` |
| Admin | `your-domain.com/admin` | Admin PIN: `admin123` |

---

## 🚀 Deploy Online (Recommended — Railway)

This makes all three links work from **any device, anywhere.**

### Step 1 — Push to GitHub
1. Create a free account at **github.com**
2. Create a new repository (e.g. `barber-hq`)
3. Upload all files from this folder to that repository

### Step 2 — Deploy on Railway
1. Go to **railway.app** and sign up (free)
2. Click **New Project → Deploy from GitHub repo**
3. Select your `barber-hq` repository
4. Railway auto-detects Node.js and deploys it
5. Go to **Settings → Networking → Generate Domain**
6. You get a link like: `barber-hq-production.up.railway.app`

### Step 3 — Add Persistent Storage (Important!)
Without this, data resets on every restart.

1. In your Railway project, click **+ New → Volume**
2. Mount path: `/data`
3. Go to your service → **Variables** → Add:
   ```
   DATA_PATH = /data/db.json
   ```
4. Redeploy the service

### Step 4 — Your 3 Links Are Ready
```
https://barber-hq-production.up.railway.app/barber   ← Staff app (installable!)
https://barber-hq-production.up.railway.app/owner    ← Owner dashboard
https://barber-hq-production.up.railway.app/admin    ← Admin panel
```

---

## 📲 Install as App (Staff Barber App)

When a barber opens `/barber` on their device:
- **Android/Chrome**: tap the install banner at the top, or browser menu → "Add to Home Screen"
- **iPhone/Safari**: tap Share → "Add to Home Screen"
- **Windows/Chrome**: click the install icon in the address bar

The app installs like a native app — no browser bar, works offline for browsing, icon on home screen.

---

## 💻 Run Locally (Shop PC without internet)

### Requirements
- Node.js from **nodejs.org** (LTS version)

### Windows
Double-click `start.bat`

### Mac / Linux
```bash
./start.sh
```

Then open:
- `http://localhost:3000/barber`
- `http://localhost:3000/owner`
- `http://localhost:3000/admin`

---

## 🔑 Default PINs

| Role | PIN | Change in |
|------|-----|-----------|
| Owner | `1234` | Admin → Settings → Change PINs |
| Admin | `admin123` | Admin → Settings → Change PINs |

**Important:** Change both PINs after first login.

---

## 💾 Backup Your Data

Your data is stored in `db.json` (local) or `/data/db.json` (Railway).
To back up: copy that file. To restore: replace it.

---

## 🌐 Alternative Hosting (Free options)

| Platform | Notes |
|----------|-------|
| **Railway** ⭐ | Easiest, persistent volume, free tier |
| **Render.com** | Free tier, use `/opt/render/project/src/db.json` as DATA_PATH |
| **Fly.io** | Free tier, supports persistent volumes |
| **VPS** | DigitalOcean, Hetzner — full control |
