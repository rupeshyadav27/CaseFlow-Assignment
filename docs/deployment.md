# Deployment Guide

This guide covers deploying the Case Management System to production.

## Prerequisites

- GitHub repository with all code pushed
- Node.js and npm installed locally
- MongoDB Atlas account (free tier available)
- Render account (free tier available)
- Vercel account (free tier available)

## Step 1: MongoDB Atlas Setup

### 1.1 Create MongoDB Atlas Account
1. Visit https://www.mongodb.com/cloud/atlas
2. Click "Try Free" or sign up
3. Create a new account

### 1.2 Create a Cluster
1. Click "Create a Cluster"
2. Select "Free" tier
3. Choose cloud provider (AWS, Google Cloud, Azure) and region
4. Click "Create Cluster" (takes 2-3 minutes)

### 1.3 Create Database User
1. In left sidebar, click "Database Access"
2. Click "Add New Database User"
3. Enter username: `admin`
4. Enter password: Create a strong password (save it!)
5. Select role: "Atlas Admin"
6. Click "Add User"

### 1.4 Configure Network Access
1. In left sidebar, click "Network Access"
2. Click "Add IP Address"
3. Select "Allow access from anywhere" (0.0.0.0/0)
   - ⚠️ For production, restrict to specific IPs
4. Click "Confirm"

### 1.5 Get Connection String
1. Click "Databases" in left sidebar
2. Click "Connect" on your cluster
3. Select "Drivers"
4. Copy connection string for Node.js
5. Replace `<password>` with database password
6. Replace `myFirstDatabase` with `case-management`

**Connection string format:**
```
mongodb+srv://admin:password@cluster.mongodb.net/case-management?retryWrites=true&w=majority
```

### 1.6 Create Database and Collections
1. Click "Collections" tab
2. Click "Create Database"
3. Database name: `case-management`
4. Collection name: `users`
5. Click "Create"

MongoDB will auto-create other collections when you insert data.

---

## Step 2: Backend Deployment (Render)

### 2.1 Create Render Account
1. Visit https://render.com
2. Sign up with GitHub
3. Authorize Render to access your GitHub repositories

### 2.2 Create New Web Service
1. Click "New +"
2. Select "Web Service"
3. Select your GitHub repository (case-management-system)
4. Choose repository and branch (main)

### 2.3 Configure Web Service
**Name:** case-management-backend

**Environment:** Node

**Build Command:**
```bash
npm install
```

**Start Command:**
```bash
npm start
```

### 2.4 Set Environment Variables
Click "Environment" and add:

| Variable | Value | Example |
|----------|-------|---------|
| `NODE_ENV` | production | production |
| `MONGODB_URI` | Your connection string | mongodb+srv://admin:password@cluster.mongodb.net/case-management |
| `JWT_SECRET` | Generate random 32-char string | `abcd1234efgh5678ijkl9101mnop1234` |
| `JWT_EXPIRES_IN` | 7d | 7d |
| `FRONTEND_URL` | Your Vercel frontend URL | https://your-frontend.vercel.app |
| `PORT` | (auto) | 10000 |
| `UPLOAD_DIR` | uploads | uploads |
| `MAX_FILE_SIZE` | 10485760 | 10485760 |

**Generate JWT_SECRET:**
```bash
# On your local machine
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2.5 Deploy
1. Click "Create Web Service"
2. Render builds and deploys (takes 2-3 minutes)
3. You'll see a unique URL: `https://case-management-backend.onrender.com`

### 2.6 Verify Deployment
```bash
curl https://case-management-backend.onrender.com/api/health
```

Should return:
```json
{
  "success": true,
  "message": "API is running"
}
```

⚠️ **Note:** Render's free tier spins down after 15 minutes of inactivity. First request after spin-down takes 30 seconds.

---

## Step 3: Frontend Deployment (Vercel)

### 3.1 Create Vercel Account
1. Visit https://vercel.com
2. Sign up with GitHub
3. Authorize Vercel to access your GitHub repositories

### 3.2 Create New Project
1. Click "New Project"
2. Select your GitHub repository (case-management-system)
3. Choose repository and branch (main)

### 3.3 Configure Project
**Project Name:** case-management-frontend

**Framework Preset:** Vite

**Root Directory:** frontend

**Build Command:**
```bash
npm run build
```

**Output Directory:** dist

**Install Command:**
```bash
npm install
```

### 3.4 Set Environment Variables
1. Click "Environment Variables"
2. Add: `VITE_API_URL`
3. Value: `https://case-management-backend.onrender.com/api`
4. Select environments: Production, Preview, Development

### 3.5 Deploy
1. Click "Deploy"
2. Vercel builds and deploys (takes 2-3 minutes)
3. You'll receive a unique URL: `https://case-management-frontend.vercel.app`

### 3.6 Update Backend CORS
1. Go back to Render backend
2. Update `FRONTEND_URL` environment variable
3. Set to: `https://case-management-frontend.vercel.app`
4. Render auto-redeploys

### 3.7 Test Deployment
1. Visit your frontend URL: `https://case-management-frontend.vercel.app`
2. Login with credentials:
   - Email: `manager@example.com`
   - Password: `Manager@123`

---

## Step 4: Seed Production Database

### Option A: From Local Machine
```bash
cd backend

# Create .env with production MONGODB_URI
echo "MONGODB_URI=mongodb+srv://admin:password@cluster.mongodb.net/case-management" > .env

# Run seed
npm run seed
```

### Option B: From Render Shell
1. Go to your Render web service
2. Click "Shell"
3. Run:
```bash
npm run seed
```

---

## Step 5: Custom Domain (Optional)

### Vercel Custom Domain
1. In Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Follow DNS configuration steps

### Render Custom Domain
1. In Render web service settings
2. Click "Custom Domains"
3. Add your custom domain
4. Update DNS records

---

## Post-Deployment Checklist

- [ ] Health check endpoint responding
- [ ] Manager can login in production
- [ ] Agent can login in production
- [ ] Can create cases
- [ ] Can assign cases
- [ ] Can upload documents
- [ ] Can add comments
- [ ] Case workflow completes end-to-end
- [ ] No console errors in browser
- [ ] No 404s for assets
- [ ] CORS working (no CORS errors)
- [ ] Error handling displays correctly
- [ ] Toast notifications appear

---

## Monitoring & Maintenance

### Logs
**Render backend logs:**
- Render dashboard → Web Service → Logs tab

**Vercel frontend logs:**
- Vercel dashboard → Project → Deployments → View Logs

### Health Checks
Monitor endpoint periodically:
```bash
curl -I https://case-management-backend.onrender.com/api/health
```

Expected: `200 OK`

### Uptime Monitoring
Set up monitoring service (optional):
- UptimeRobot
- Pingdom
- New Relic
- Datadog

---

## Troubleshooting

### Backend Won't Deploy
**Error:** "Build failed"
- Check `npm install` succeeds locally
- Verify all dependencies in package.json
- Check for Node version compatibility

**Error:** "Connection refused"
- Verify MONGODB_URI is correct
- Check MongoDB Atlas allows Render IP (0.0.0.0/0)
- Confirm database user password

### Frontend Won't Deploy
**Error:** "Build failed"
- Check `npm run build` succeeds locally
- Verify all dependencies in package.json
- Check for TypeScript errors

**Error:** "VITE_API_URL not defined"
- Verify environment variable is set in Vercel
- Redeploy after setting variable

### CORS Errors
**Error:** "Access to XMLHttpRequest blocked by CORS"
- Check backend FRONTEND_URL includes protocol
- Verify FRONTEND_URL matches actual frontend URL
- Confirm backend redeploy after changing FRONTEND_URL

### Login Issues
**Error:** "Invalid credentials" with correct email/password
- Check database was seeded
- Verify MONGODB_URI points to correct database
- Check JWT_SECRET matches on backend

### File Upload Issues
**Error:** "File upload failed"
- Check file size < 10MB
- Verify file type supported (PDF, JPG, PNG, WEBP)
- Check backend UPLOAD_DIR exists and is writable
- Note: Files won't persist on Render after restart

---

## File Storage Limitations

### Current Implementation
Files are stored locally in `backend/uploads/`. On Render's free tier:
- Files deleted when service restarts or spins down
- Not suitable for production use
- Only good for development/testing

### Production Solution
For production, implement cloud storage:

#### Option 1: AWS S3
```javascript
// Example using aws-sdk
const AWS = require('aws-sdk');
const s3 = new AWS.S3();

// Upload
const params = {
  Bucket: 'my-bucket',
  Key: filename,
  Body: fileStream
};
await s3.upload(params).promise();

// Download
const url = s3.getSignedUrl('getObject', { Bucket, Key, Expires: 3600 });
```

Environment variables:
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`
- `AWS_S3_BUCKET`

#### Option 2: Cloudinary
```javascript
const cloudinary = require('cloudinary').v2;

// Upload
const result = await cloudinary.uploader.upload(fileStream);
```

Environment variables:
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

#### Option 3: Firebase Storage
```javascript
const admin = require('firebase-admin');
const bucket = admin.storage().bucket();

// Upload
await bucket.file(filename).save(fileStream);
```

Environment variables:
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`

---

## Database Backup

### MongoDB Atlas Backup
1. MongoDB Atlas handles automatic backups
2. Free tier: 7-day backup retention
3. Restores available in Backup tab

### Manual Backup
```bash
# Export all data
mongoexport --uri "mongodb+srv://admin:password@cluster.mongodb.net/case-management" --collection=users --out=users.json
mongoexport --uri "mongodb+srv://admin:password@cluster.mongodb.net/case-management" --collection=cases --out=cases.json
```

---

## Scaling Considerations

### For More Users
1. **Database:** Upgrade MongoDB cluster
2. **Backend:** Upgrade Render plan (paid tiers have guaranteed resources)
3. **Frontend:** Vercel handles auto-scaling for free

### For More Storage
1. Implement cloud storage (S3, Cloudinary, etc.)
2. Add CDN for static assets

### For Better Performance
1. Add Redis caching (reduce database queries)
2. Implement pagination (already done)
3. Add search indexing (MongoDB supports)

---

## Security in Production

### SSL/TLS
- Vercel: Automatic HTTPS
- Render: Automatic HTTPS

### Environment Variables
- ✅ Never commit `.env`
- ✅ Use `.env.example` only
- ✅ Generate strong JWT_SECRET
- ✅ Keep database password secure

### Rate Limiting
Consider adding to backend for production:
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### HTTPS Only
Configure in production:
```javascript
const helmet = require('helmet');
app.use(helmet({
  contentSecurityPolicy: false,
  hsts: { maxAge: 31536000 }
}));
```

---

## Cost Estimate

### Free Tier
- MongoDB Atlas: Free forever (512MB storage)
- Render: Free (with limitations)
- Vercel: Free

**Total:** $0/month (limited capabilities)

### Production Tier
- MongoDB Atlas: $57/month (dedicated cluster)
- Render: $7-50/month depending on compute
- Vercel: Free for pro features
- AWS S3: ~$0.023/GB (minimal for small use)

**Total:** $65-100/month

---

## FAQ

**Q: Can I deploy to other platforms?**
A: Yes! The code works on any Node.js platform (Heroku, Railway, Fly.io, etc.)

**Q: How do I update the code?**
A: Push to GitHub main branch; Render and Vercel auto-redeploy

**Q: How do I revert to previous version?**
A: Both Render and Vercel maintain deployment history; click "Rollback"

**Q: Can I use my own domain?**
A: Yes, both Render and Vercel support custom domains

**Q: What if I exceed database limits?**
A: Upgrade MongoDB tier in Atlas dashboard

---

## Production URLs (Examples)

After deployment, update these URLs everywhere:

```
Frontend: https://case-management-frontend.vercel.app
Backend:  https://case-management-backend.onrender.com/api
Database: mongodb+srv://cluster.mongodb.net/case-management
```

Update in:
- Frontend `.env` → `VITE_API_URL`
- Backend Render environment variables
- README.md (for reference)
- Postman collection (for testing)

---

**Last Updated:** August 19, 2026
