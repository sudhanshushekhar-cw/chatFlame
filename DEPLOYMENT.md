# Deployment Guide

## Quick Start

### 1. Backend Deployment (Heroku Example)

```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
cd backend
heroku create your-app-name

# Set environment variables
heroku config:set MONGO_URI=your-mongodb-uri
heroku config:set JWT_SECRET=your-secret-key
heroku config:set RAZORPAY_KEY_ID=your-key-id
heroku config:set RAZORPAY_KEY_SECRET=your-key-secret
heroku config:set OPENAI_API_KEY=your-openai-key

# Deploy
git push heroku main
```

### 2. Frontend Deployment (Vercel Example)

```bash
# Install Vercel CLI
npm i -g vercel

# Update vite.config.js proxy target to your backend URL
# Build and deploy
cd frontend
npm run build
vercel --prod
```

## Detailed Deployment Steps

### Backend on Railway

1. **Sign up** at [railway.app](https://railway.app)
2. **New Project** → Deploy from GitHub
3. **Select repository** and `backend` folder
4. **Add environment variables**:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `OPENAI_API_KEY`
   - `PORT` (auto-set)
5. **Deploy** - Railway auto-detects Node.js

### Frontend on Netlify

1. **Sign up** at [netlify.com](https://netlify.com)
2. **New site** → Import from Git
3. **Build settings**:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
4. **Environment variables** (if needed)
5. **Deploy**

### MongoDB Atlas Setup

1. **Create account**: [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. **Create cluster** (Free M0 tier)
3. **Database Access**:
   - Create database user
   - Set username and password
4. **Network Access**:
   - Add IP: `0.0.0.0/0` (allow all) or specific IPs
5. **Connect**:
   - Click "Connect" → "Connect your application"
   - Copy connection string
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/dating-app?retryWrites=true&w=majority`

### Razorpay Production Setup

1. **Dashboard** → Settings → API Keys
2. **Switch to Live Mode**
3. **Generate Live Keys**
4. **Update environment variables** with live keys
5. **Test with real payments** (small amounts first)

### OpenRouter API Setup (Recommended)

1. **Create account**: [openrouter.ai](https://openrouter.ai)
2. **Get API key**: Dashboard → Keys → Create Key
3. **Choose model**: Default is `openai/gpt-3.5-turbo` (can use other models)
4. **Update environment variables**:
   ```
   OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
   OPENROUTER_API_KEY=sk-or-v1-your-key
   OPENROUTER_MODEL=openai/gpt-3.5-turbo
   ```

### OpenAI API Setup (Alternative)

1. **Account**: [platform.openai.com](https://platform.openai.com)
2. **API Keys**: Create new secret key
3. **Billing**: Add payment method (required)
4. **Usage Limits**: Set monthly budget if needed
5. **Update environment variable**: `OPENAI_API_KEY=sk-xxxxx`

## Environment Configuration

### Backend `.env` (Production)

```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/dating-app
JWT_SECRET=super-secret-production-key-min-32-chars
RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=xxxxx

# OpenRouter API (recommended)
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=openai/gpt-3.5-turbo

# OR use OpenAI directly
OPENAI_API_KEY=sk-xxxxx

PORT=5000
NODE_ENV=production
```

### Frontend Configuration

Update `vite.config.js` for production:

```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'https://your-backend-url.herokuapp.com',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
```

Or use environment variables:

```javascript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
```

## Post-Deployment Checklist

- [ ] Backend health check: `https://your-backend.com/api/health`
- [ ] Test registration flow
- [ ] Test payment (use test mode first)
- [ ] Test chat functionality
- [ ] Check CORS settings
- [ ] Verify MongoDB connection
- [ ] Monitor error logs
- [ ] Set up error tracking (optional: Sentry)

## Troubleshooting

### Backend Issues

**Error: MongoDB connection failed**
- Check `MONGO_URI` format
- Verify network access in Atlas
- Check database user credentials

**Error: JWT verification failed**
- Ensure `JWT_SECRET` is set
- Check token expiration
- Verify token format in requests

**Error: Razorpay payment failed**
- Verify API keys (test vs live)
- Check order creation logs
- Verify signature algorithm

### Frontend Issues

**Error: API calls failing**
- Check CORS configuration
- Verify backend URL
- Check network tab for errors

**Error: Payment not loading**
- Verify Razorpay script loading
- Check browser console
- Ensure HTTPS in production

## Monitoring

### Recommended Tools

- **Backend Logs**: Heroku logs / Railway logs
- **Error Tracking**: Sentry (optional)
- **Uptime Monitoring**: UptimeRobot (free)
- **Analytics**: Google Analytics (optional)

## Scaling Considerations

- **Database**: MongoDB Atlas auto-scales
- **Backend**: Use multiple dynos/instances
- **CDN**: Use Cloudflare for static assets
- **Caching**: Add Redis for rate limiting
- **Load Balancing**: Use platform load balancers

## Security Checklist

- [ ] HTTPS enabled (automatic on most platforms)
- [ ] Strong JWT_SECRET (32+ characters)
- [ ] MongoDB network restrictions
- [ ] Environment variables secured
- [ ] No sensitive data in code
- [ ] CORS configured correctly
- [ ] Rate limiting (optional)

## Cost Estimation

### Free Tier Options
- **MongoDB Atlas**: 512MB free
- **Heroku**: Free tier (limited hours)
- **Railway**: $5/month free credit
- **Vercel**: Free tier available
- **Netlify**: Free tier available

### Paid Options (Production)
- **MongoDB Atlas**: ~$9/month (M2 cluster)
- **Backend Hosting**: ~$7-25/month
- **Frontend Hosting**: Free (Vercel/Netlify)
- **OpenAI API**: Pay-per-use (~$0.002 per 1K tokens)
- **Razorpay**: 2% transaction fee

## Support

For issues:
1. Check logs (backend and frontend)
2. Verify environment variables
3. Test endpoints with Postman/curl
4. Check platform status pages

