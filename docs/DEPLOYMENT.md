# Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Supabase account and project
- Vercel account (for deployment)
- Git repository

## Environment Setup

### 1. Supabase Configuration

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from your Supabase project dashboard:
1. Go to Project Settings → API
2. Copy the Project URL
3. Copy the anon/public key

### 2. Database Setup

Run the database migrations in order:

```bash
# In Supabase SQL Editor, run these files in order:
1. setup-database-safe.sql (UPDATED - includes bio and avatar_url)
2. supabase/migrations/20250303000000_add_profile_customization.sql
3. supabase/migrations/20250303000001_add_private_messages.sql
```

**Important:** If you already ran `setup-database-safe.sql` before and are getting "database error" when adding users, run `fix-profiles-table.sql` to add the missing columns.

Or use Supabase CLI:
```bash
supabase db push
```

### 3. Local Development

Install dependencies:
```bash
npm install
```

Start development server:
```bash
npm run dev
```

Access at: `http://localhost:5173`

## Vercel Deployment

### Method 1: Vercel CLI

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Add environment variables:
```bash
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
```

5. Deploy to production:
```bash
vercel --prod
```

### Method 2: Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Configure project:
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. Click "Deploy"

### Method 3: GitHub Integration

1. Push code to GitHub
2. Connect repository to Vercel
3. Vercel auto-deploys on push to main branch
4. Configure environment variables in Vercel dashboard

## Post-Deployment

### 1. Verify Deployment

- [ ] App loads without errors
- [ ] Authentication works
- [ ] Database connection successful
- [ ] Real-time features working
- [ ] Private messaging functional

### 2. Configure Supabase

Update Supabase Auth settings:
1. Go to Authentication → URL Configuration
2. Add your Vercel domain to:
   - Site URL
   - Redirect URLs

Example:
```
Site URL: https://your-app.vercel.app
Redirect URLs: https://your-app.vercel.app/**
```

### 3. Test Features

- [ ] User registration
- [ ] User login
- [ ] Profile customization
- [ ] Public chat
- [ ] Private messaging
- [ ] Settings persistence
- [ ] Dark mode toggle

## Troubleshooting

### Build Errors

**Error: Environment variables not found**
- Solution: Add environment variables in Vercel dashboard
- Go to Project Settings → Environment Variables

**Error: Build failed**
- Check build logs in Vercel dashboard
- Ensure all dependencies are in package.json
- Run `npm run build` locally to test

### Runtime Errors

**Error: Failed to connect to Supabase**
- Verify environment variables are correct
- Check Supabase project is active
- Ensure RLS policies are enabled

**Error: Authentication not working**
- Update Supabase redirect URLs
- Check Site URL configuration
- Verify anon key is correct

### Database Issues

**Error: Table does not exist**
- Run all migration files in order
- Check Supabase SQL Editor for errors
- Verify migrations completed successfully

**Error: Permission denied**
- Check RLS policies are enabled
- Verify user authentication
- Review policy definitions

## Performance Optimization

### 1. Enable Caching

Add to `vercel.json`:
```json
{
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### 2. Enable Compression

Vercel automatically enables gzip/brotli compression.

### 3. Optimize Images

- Use WebP format
- Implement lazy loading
- Use appropriate image sizes

## Monitoring

### Vercel Analytics

Enable in Vercel dashboard:
1. Go to Project Settings
2. Enable Analytics
3. View metrics in Analytics tab

### Error Tracking

Consider adding:
- Sentry for error tracking
- LogRocket for session replay
- PostHog for analytics

## Security Checklist

- [ ] Environment variables secured
- [ ] RLS policies enabled
- [ ] HTTPS enforced
- [ ] CORS configured
- [ ] Rate limiting enabled (Supabase)
- [ ] Input validation implemented
- [ ] XSS protection enabled

## Maintenance

### Regular Updates

- Update dependencies monthly
- Monitor Supabase usage
- Review error logs
- Check performance metrics
- Backup database regularly

### Scaling Considerations

- Monitor Supabase quotas
- Consider upgrading Supabase plan
- Implement caching strategies
- Optimize database queries
- Use CDN for static assets

## Support

For issues:
1. Check Vercel deployment logs
2. Review Supabase logs
3. Check browser console
4. Review documentation
5. Contact support if needed

## Useful Commands

```bash
# Local development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Deploy to Vercel
vercel --prod

# View deployment logs
vercel logs

# Check environment variables
vercel env ls
```

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
