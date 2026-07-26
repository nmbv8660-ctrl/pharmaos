# 🚀 PharmaOS — Render.com Deploy Guide

## ✅ Code Ready — Build Tested Successfully

Your code is **100% Render-ready**. No serverless function limits, no consolidation needed. Render runs Next.js as a normal Node.js server.

---

## 📋 Why Render (Not Vercel)?

| Issue | Vercel (Free) | Render (Free) |
|-------|---------------|---------------|
| Serverless function limit | ❌ 12 max (you have 36) | ✅ No limit — runs as normal server |
| Catch-all routing bug | ❌ Next.js 16 issue | ✅ Not an issue (normal server) |
| Build | ✅ Works | ✅ Works |
| Free tier cost | $0 | $0 |
| Spins down on idle | No | Yes (15 min idle) — first request takes ~30s to wake |

---

## 📋 Step-by-Step Deploy Instructions

### Step 1: Go to Render.com

1. Open **https://render.com** in your browser
2. Click **"Get Started"** or **"Sign Up"**
3. Sign up with **GitHub** (easiest — use the same GitHub account: `nmbv8660-ctrl`)

---

### Step 2: Create New Web Service

1. After login, click **"New +"** (top right)
2. Select **"Web Service"**
3. Click **"Build and deploy from a Git repository"**
4. Click **"Next"**

---

### Step 3: Connect GitHub Repository

1. Select your GitHub account: `nmbv8660-ctrl`
2. Find and select repository: `pharmaos`
3. Click **"Connect"**

*(If repo doesn't show, click "Configure account" and grant access to `nmbv8660-ctrl/pharmaos`)*

---

### Step 4: Configure Web Service

Fill in these settings:

| Field | Value |
|-------|-------|
| **Name** | `pharmaos` (or any name you want) |
| **Region** | `Singapore` (closest to your users) or `Oregon` (default) |
| **Runtime** | `Node` (auto-detected) |
| **Branch** | `main` |
| **Build Command** | `bun install && bun run build:sandbox` |
| **Start Command** | `bun run start` |
| **Instance Type** | `Free` ($0/month) |

---

### Step 5: Add Environment Variable

Scroll down to **"Environment Variables"** section. Add:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | `postgresql://postgres.YOUR_PROJECT_REF:YOUR_PASSWORD@aws-X-XX.pooler.supabase.com:5432/postgres` (replace with your actual Supabase connection string — get it from Supabase Dashboard → Project Settings → Database → Connection string) |
| `NODE_ENV` | `production` |

**That's the only required env var.**

---

### Step 6: Advanced Settings (Optional)

Expand **"Advanced"** section:

| Field | Value |
|-------|-------|
| **Health Check Path** | `/api` |
| **Auto-Deploy** | ✅ Enabled (default) |

---

### Step 7: Deploy!

1. Click **"Create Web Service"** button at the bottom
2. Wait for build to complete (**3-5 minutes**)
3. You'll see live logs during build

---

### Step 8: Get Your Live URL

When deployment is complete, Render gives you a URL like:
```
https://pharmaos-xxxx.onrender.com
```

This is your **permanent production URL**. Bookmark it!

---

## 🔑 Login Credentials (After Deploy)

**Dev Account:**
- Store Name: `Dev John`
- PIN: `2462`
- Email: `dev@pharmaos.internal`
- Password: `Joai246265663`

---

## 🎉 After Deploy — Auto-Update Setup

Once deployed, **changes are automatic**:

```
You ask me to change something in Z.ai
    ↓
I modify code here
    ↓
I run: git add . && git commit -m "update" && git push
    ↓
GitHub update ho jata hai
    ↓
Render auto-detects GitHub push (auto-deploy enabled)
    ↓
3-5 minutes later → LIVE on your Render URL! ✅
```

---

## ⚠️ Important Notes

### Free Tier Limitations:
- **512MB RAM** — enough for PharmaOS
- **Spins down after 15 min idle** — first request takes ~30s to wake up
- **750 hours/month** — enough for 1 always-on service

### Production URL:
- Render URL is permanent: `https://pharmaos-xxxx.onrender.com`
- Can add custom domain later (e.g., `pharmaos.com`)

### Database:
- Already on Supabase (cloud) — works from Render directly
- No database migration needed

---

## 🆘 Troubleshooting

### Build Fails?
- Check build logs in Render dashboard
- Common issues: missing env vars, port conflicts
- Send me the error log — I'll fix immediately

### App Loads but Blank?
- Wait 30s (free tier cold start)
- Check if `DATABASE_URL` is set correctly
- Check browser console for errors

### "Z" or Connection Error?
- Render service might be sleeping
- Visit the URL — first visit wakes it up (30s wait)
- If still failing, check Render dashboard → "Events" tab

---

## 📞 Need Help?

If anything fails, send me:
1. **Screenshot of Render build logs**
2. **Error message** (if any)
3. **Render service URL**

I'll fix immediately.

---

## 🎯 Summary

| Step | Action | Time |
|------|--------|------|
| 1 | Sign up on Render.com with GitHub | 2 min |
| 2 | Create Web Service → Connect `pharmaos` repo | 1 min |
| 3 | Configure: Build=`bun install && bun run build:sandbox`, Start=`bun run start` | 1 min |
| 4 | Add `DATABASE_URL` env var | 1 min |
| 5 | Click "Create Web Service" | 3-5 min (build) |
| 6 | Get live URL → Login → Done! | 1 min |

**Total time: ~10 minutes** ⏱️
