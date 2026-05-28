# Deployment Guide

OmniParse is designed to deploy on the free tier of modern cloud platforms. This guide covers deployment to Vercel (frontend) and Render (backend).

## Architecture Overview

- **Frontend**: Vercel (Next.js optimized)
- **Backend**: Render (Python/FastAPI optimized)
- **Database**: Supabase PostgreSQL (free tier compatible)
- **File Storage**: Uploadthing or Cloudinary (Phase 2)
- **Cache/Queue**: Upstash Redis (Phase 2)

## Prerequisites

- GitHub account
- Vercel account (https://vercel.com)
- Render account (https://render.com)
- Supabase account (https://supabase.com)

## Step 1: Database Setup (Supabase)

### Create Supabase Project

1. Go to https://supabase.com and sign up
2. Click "New Project"
3. Fill in project details:
   - Project name: `omniparse`
   - Password: Generate strong password
   - Region: Choose closest to you
4. Wait for project to initialize

### Get Connection String

1. Navigate to Project Settings → Database
2. Copy the "Connection string" (PostgreSQL)
3. Modify it for async Python:
   ```
   postgresql+asyncpg://postgres:[PASSWORD]@[HOST]:5432/postgres
   ```

### Initialize Database

1. In Supabase dashboard, go to SQL Editor
2. Click "New Query"
3. Run the following to create users table:
   ```sql
   CREATE TABLE IF NOT EXISTS users (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       full_name VARCHAR(100) NOT NULL,
       email VARCHAR(255) UNIQUE NOT NULL,
       hashed_password VARCHAR(255) NOT NULL,
       is_active BOOLEAN DEFAULT true,
       is_verified BOOLEAN DEFAULT false,
       created_at TIMESTAMPTZ DEFAULT now(),
       updated_at TIMESTAMPTZ DEFAULT now()
   );
   
   CREATE INDEX idx_user_email_active ON users(email, is_active);
   ```

4. Run the query to create the table

## Step 2: Backend Deployment (Render)

### Create Render Account and App

1. Go to https://render.com and sign up with GitHub
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select `OmniParse` repository

### Configure Web Service

**Basic Settings:**
- Name: `omniparse-api`
- Root Directory: `backend`
- Runtime: `Python 3.11`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port 8000`

**Environment Variables:**
```
APP_NAME=DocuSense
ENVIRONMENT=production
SECRET_KEY=[Generate random 32+ char string]
JWT_SECRET_KEY=[Generate random 32+ char string]
DATABASE_URL=postgresql+asyncpg://[from Supabase]
JWT_ALGORITHM=HS256
JWT_ACCESS_EXPIRE_MINUTES=30
JWT_REFRESH_EXPIRE_DAYS=7
ALLOWED_ORIGINS=["https://omniparse.vercel.app"]
```

**Instance Type:**
- Free tier (sufficient for Phase 1)

### Deploy

1. Click "Deploy"
2. Wait for deployment (2-3 minutes)
3. Get your service URL: `https://omniparse-api.onrender.com`

### Keep Backend Alive

Add a health check to prevent service from spinning down:

1. Create `scripts/health-check.js` locally:
```javascript
const url = process.env.RENDER_EXTERNAL_URL || "https://omniparse-api.onrender.com";

setInterval(async () => {
  try {
    await fetch(url + "/api/health");
    console.log("Health check OK");
  } catch (error) {
    console.error("Health check failed:", error);
  }
}, 14 * 60 * 1000); // Every 14 minutes
```

2. Or create a scheduled job in Render dashboard to ping `/api/health` every 10 minutes

## Step 3: Frontend Deployment (Vercel)

### Create Vercel Project

1. Go to https://vercel.com and sign up with GitHub
2. Click "Add New..." → "Project"
3. Select `OmniParse` repository

### Configure Project

**Project Settings:**
- Framework Preset: `Next.js`
- Root Directory: `frontend`

**Build & Output Settings:**
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm ci`

**Environment Variables:**
```
NEXT_PUBLIC_API_URL=https://omniparse-api.onrender.com
```

### Deploy

1. Click "Deploy"
2. Wait for build (2-3 minutes)
3. Get your frontend URL: `https://omniparse.vercel.app`

## Step 4: Configure CORS

Update backend `.env` in Render:
```
ALLOWED_ORIGINS=["https://omniparse.vercel.app"]
```

## Step 5: Testing Deployment

### Test Backend
```bash
curl https://omniparse-api.onrender.com/api/health
```

### Test Registration Flow
```bash
# Register
curl -X POST https://omniparse-api.onrender.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Test User",
    "email": "test@example.com",
    "password": "TestPassword123"
  }'

# Login
curl -X POST https://omniparse-api.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPassword123"
  }'
```

### Test Frontend
Visit `https://omniparse.vercel.app` and:
1. Check landing page loads
2. Click "Start Free"
3. Navigate to register page
4. Fill form and submit
5. Verify redirect to dashboard

## Continuous Deployment

### Automatic Deployments

**Vercel:**
- Automatically deploys on push to `main` branch
- Preview deploys on pull requests

**Render:**
- Enable auto-deploy in Render dashboard
- Check "Deploy on git push"

### Manual Deployments

**Vercel:**
```bash
npm install -g vercel
vercel deploy --prod
```

**Render:**
- Use Render dashboard or push to main branch

## Monitoring & Logs

### Backend Logs (Render)
1. Go to Render dashboard
2. Select your service
3. Click "Logs" tab
4. View real-time logs

### Frontend Logs (Vercel)
1. Go to Vercel dashboard
2. Select your project
3. Click "Deployments" → latest deployment
4. Click "Logs" tab

## Troubleshooting

### Backend Not Starting

**Check logs:**
```bash
# Via Render dashboard → Logs
# Look for:
# - Import errors
# - Missing environment variables
# - Database connection errors
```

**Common issues:**
- Missing `DATABASE_URL`: Add to Render environment variables
- Python version mismatch: Ensure `python/requirements.txt` has compatible versions
- Port binding: FastAPI should bind to port 8000

### Frontend Not Connecting to Backend

**Check:**
1. `NEXT_PUBLIC_API_URL` is correct in Vercel environment
2. Backend CORS allows frontend origin
3. Backend is running (check `/api/health`)
4. Browser console for error messages

### Database Connection Failed

**Check:**
1. Supabase project is active
2. `DATABASE_URL` is correct and includes `+asyncpg`
3. Supabase IP whitelist allows Render IPs (usually automatic)
4. Database tables exist

## Performance Optimization

### Frontend (Vercel)

1. Enable automatic code splitting (default in Next.js)
2. Use Image component for optimization
3. Deploy to multiple regions (via Vercel Analytics)

### Backend (Render)

1. Enable caching with Redis (Upstash) - Phase 2
2. Use connection pooling for database
3. Implement rate limiting - already done
4. Cache static responses

## Scaling Beyond Free Tier

### When to Upgrade

- Frontend: When you exceed Vercel's free tier limits (~100GB/month bandwidth)
- Backend: When you exceed Render's free tier (750 hours/month)
- Database: When you exceed Supabase's free tier (500MB)

### Upgrade Path

1. **Frontend**: Vercel Pro ($20/month) - unlimited projects, domains
2. **Backend**: Render Starter Plan ($7/month per service) - no spinning down
3. **Database**: Supabase Pro ($25/month) - 8GB database, higher limits

## Security in Production

- ✅ HTTPS enabled (automatic on Vercel & Render)
- ✅ JWT authentication with refresh tokens
- ✅ CORS configured
- ✅ Rate limiting on auth endpoints
- ✅ Passwords hashed with bcrypt
- ✅ No secrets in code (all in environment variables)

## Next Steps

1. Monitor deployment for errors
2. Test all authentication flows
3. Set up error tracking (Sentry, LogRocket)
4. Set up performance monitoring
5. Plan Phase 2 deployment (OCR, LLM endpoints)

---

**Happy deploying! 🚀**

For issues: Check Render & Vercel dashboards for error messages, or contact support teams.
