# 🚀 Deploy to Vercel - Quick Guide

## Prerequisites
- Supabase project set up
- Database migrations run
- Code tested locally

## 5-Minute Deployment

### Step 1: Prepare Environment Variables
Copy these from your Supabase dashboard (Project Settings → API):
- Project URL
- Anon/Public Key

### Step 2: Deploy to Vercel

#### Option A: Vercel Dashboard (Easiest)
1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Configure:
   - Framework: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add Environment Variables:
   - `VITE_SUPABASE_URL` = your_supabase_url
   - `VITE_SUPABASE_ANON_KEY` = your_anon_key
6. Click **Deploy**

#### Option B: Vercel CLI (Fastest)
```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables when prompted
# Then deploy to production
vercel --prod
```

### Step 3: Update Supabase
1. Go to Supabase Dashboard
2. Authentication → URL Configuration
3. Add your Vercel URL:
   - Site URL: `https://your-app.vercel.app`
   - Redirect URLs: `https://your-app.vercel.app/**`

### Step 4: Test
1. Visit your Vercel URL
2. Create an account
3. Send a message
4. Test private messaging
5. Verify all features work

## That's It! 🎉

Your Royal Kingdom Chat is now live!

## Troubleshooting

### Build Failed?
- Check environment variables are set
- Verify Supabase credentials are correct
- Review build logs in Vercel dashboard

### Can't Login?
- Update Supabase redirect URLs
- Check Site URL is correct
- Verify environment variables

### Features Not Working?
- Check browser console for errors
- Verify database migrations ran
- Check Supabase RLS policies are enabled

## Next Steps

1. Share your app URL
2. Monitor for issues
3. Check [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for advanced configuration
4. Review [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) for production readiness

## Support

- Vercel Docs: https://vercel.com/docs
- Supabase Docs: https://supabase.com/docs
- Project Docs: [docs/](docs/)

---

**Need help?** Check [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)
