# ShopSphere Deployment Guide

Deploy the **React frontend** on Vercel and the **Express API** on Render with MongoDB Atlas.

---

## 1. MongoDB Atlas (Database)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and whitelist IP `0.0.0.0/0` (or Render's IPs for production).
3. Copy the connection string:
   ```
   mongodb+srv://<user>:<password>@cluster.mongodb.net/shopsphere?retryWrites=true&w=majority
   ```

---

## 2. Backend on Render

### Create Web Service

1. Push your code to GitHub.
2. Go to [render.com](https://render.com) → **New** → **Web Service**.
3. Connect your repository and set:
   - **Root Directory**: `server`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

### Environment Variables

Set these in Render → Environment:

| Variable | Example |
|----------|---------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (Render sets this automatically) |
| `MONGODB_URI` | Your Atlas connection string |
| `JWT_SECRET` | Long random string |
| `JWT_EXPIRE` | `7d` |
| `JWT_COOKIE_EXPIRE` | `7` |
| `CLIENT_URL` | `https://your-app.vercel.app` |
| `STRIPE_SECRET_KEY` | `sk_live_...` or test key |
| `STRIPE_WEBHOOK_SECRET` | From Stripe dashboard |
| `RAZORPAY_KEY_ID` | `rzp_live_...` or test key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_EMAIL` | Your email |
| `SMTP_PASSWORD` | App password |
| `FROM_NAME` | `ShopSphere` |
| `FROM_EMAIL` | `noreply@shopsphere.com` |

### Deploy & Seed

After deploy, open Render Shell or run locally against Atlas:

```bash
cd server && npm run seed
```

Note your API URL: `https://shopsphere-api.onrender.com`

---

## 3. Frontend on Vercel

### Create Project

1. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**.
2. Import your GitHub repo.
3. Set **Root Directory** to `client`.
4. Framework Preset: **Vite**.

### Environment Variables

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://shopsphere-api.onrender.com/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_live_...` |
| `VITE_RAZORPAY_KEY_ID` | `rzp_live_...` |

### Vercel Rewrites

Update `client/vercel.json` — replace the API destination with your Render URL:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://shopsphere-api.onrender.com/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Alternatively, point `VITE_API_URL` directly to Render and skip the proxy rewrite.

### Deploy

Click **Deploy**. Your store will be live at `https://your-app.vercel.app`.

---

## 4. Post-Deployment Checklist

- [ ] Update `CLIENT_URL` on Render to match your Vercel domain
- [ ] Configure Stripe webhook: `https://shopsphere-api.onrender.com/api/payments/stripe/webhook`
- [ ] Test Razorpay in test mode before going live
- [ ] Run seed script or create admin user manually
- [ ] Verify CORS: `CLIENT_URL` must exactly match Vercel URL (no trailing slash)
- [ ] Enable HTTPS (automatic on Vercel & Render)

---

## 5. Local Production Build Test

```bash
# Build frontend
cd client && npm run build && npm run preview

# Run server in production mode
cd server && NODE_ENV=production npm start
```

---

## 6. Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Ensure `CLIENT_URL` matches frontend origin exactly |
| 401 on API calls | Check JWT token in localStorage; verify `JWT_SECRET` |
| Render cold start | Free tier sleeps after inactivity; first request may be slow |
| MongoDB connection failed | Whitelist IPs; verify connection string encoding for special chars |
| Payments fail | Use test keys in staging; verify webhook secrets |

---

## Architecture

```
┌─────────────┐      HTTPS       ┌──────────────┐      ┌─────────────┐
│   Vercel    │ ───────────────► │    Render    │ ───► │ MongoDB     │
│  (React)    │   /api requests  │  (Express)   │      │   Atlas     │
└─────────────┘                  └──────────────┘      └─────────────┘
                                        │
                                        ▼
                                 Stripe / Razorpay
```
