# 🚀 PharmaOS — Vercel Deploy Guide

## ✅ Code Ready — Build Tested Successfully

Your code is **100% Vercel-ready**. Production build tested and works.

---

## 📋 Step-by-Step Deploy Instructions

### Step 1: Push Code to GitHub

```bash
# If you don't have a GitHub repo yet:
# 1. Go to https://github.com/new
# 2. Create new repository (name: pharmaos)
# 3. Don't add README/license (we have code already)

# Then connect this sandbox code to GitHub:
git remote add origin https://github.com/YOUR_USERNAME/pharmaos.git
git branch -M main
git push -u origin main
```

**If you don't have GitHub access from sandbox**, download code as ZIP and upload to GitHub manually.

---

### Step 2: Connect to Vercel

1. Go to **https://vercel.com/new**
2. Click **"Import Git Repository"**
3. Select your `pharmaos` repo
4. Vercel will auto-detect Next.js framework ✅

---

### Step 3: Configure Environment Variables

In Vercel deploy screen, add these **Environment Variables**:

| Name | Value | Environment |
|------|-------|-------------|
| `DATABASE_URL` | `postgresql://postgres.okzueodczieadpfzniel:Joai24626%23%23@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres` | Production + Preview |

**That's the only required env var.** (Your `.env` file already has it.)

---

### Step 4: Deploy!

Click **"Deploy"** button.

⏱️ **2-3 minutes** for first deploy.

You'll get a live URL like: `https://pharmaos-xxxxx.vercel.app`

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
Vercel auto-detects GitHub push
    ↓
2 minutes later → LIVE on your Vercel URL! ✅
```

---

## 🔑 Login Credentials (After Deploy)

**Dev Account:**
- Store Name: `Dev John`
- PIN: `2462`
- Email: `dev@pharmaos.internal`
- Password: `Joai246265663`

---

## ⚠️ Important Notes

1. **"Z" preview issue**: After Vercel deploy, this **permanently gone** — Vercel servers run 24/7
2. **Database**: Already on Supabase (cloud) — works from Vercel directly
3. **Cost**: Vercel free tier is enough for testing/development
4. **Custom domain**: Can add later (e.g., `pharmaos.com`)

---

## 🆘 Need Help?

If deploy fails, send me:
1. Error message from Vercel
2. Screenshot of deploy logs

I'll fix immediately.
