# Troubleshooting Guide - Royal Kingdom Chat

## "Failed to fetch" Error When Creating Account

This error means the app cannot connect to Supabase. Here are the solutions:

---

## ✅ SOLUTION 1: Restart Dev Server (Most Common)

**Problem:** Environment variables are only loaded when the dev server starts.

**Solution:**
```bash
# Stop the dev server (Ctrl+C)
# Then restart it
npm run dev
```

**Why this works:** Vite only reads `.env` files at startup. If you created/modified `.env` while the server was running, it won't see the changes.

---

## ✅ SOLUTION 2: Check Supabase Project Status

**Problem:** Your Supabase project might be paused or inactive.

**Solution:**
1. Go to https://supabase.com/dashboard
2. Select your project: `ibdzkidcpzbhhrltxuml`
3. Check if it shows "Paused" or "Inactive"
4. If paused, click "Resume" or "Restore"

**Why this happens:** Free tier Supabase projects pause after inactivity.

---

## ✅ SOLUTION 3: Verify Environment Variables

**Check your `.env` file:**
```bash
# Should look like this:
VITE_SUPABASE_PROJECT_ID="ibdzkidcpzbhhrltxuml"
VITE_SUPABASE_URL="https://ibdzkidcpzbhhrltxuml.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

**Common mistakes:**
- ❌ Missing quotes around values
- ❌ Extra spaces before/after `=`
- ❌ File named `.env.txt` instead of `.env`
- ❌ File in wrong directory (should be in project root)

**Verify in browser console:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for "🔍 Environment Variables Check"
4. Should show "✅ Set" for both variables

---

## ✅ SOLUTION 4: Check Network/Firewall

**Problem:** Firewall or network blocking Supabase.

**Test connection:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for "🔍 Supabase Connection Test"
4. Should show "✅ Supabase is reachable"

**If blocked:**
- Disable VPN temporarily
- Check firewall settings
- Try different network
- Check if `supabase.co` is accessible

---

## ✅ SOLUTION 5: Clear Browser Cache

**Problem:** Old cached data interfering.

**Solution:**
```bash
# Chrome/Edge: Ctrl+Shift+Delete
# Firefox: Ctrl+Shift+Delete
# Or use Incognito/Private mode
```

---

## ✅ SOLUTION 6: Verify Supabase Configuration

**Check Supabase Dashboard:**

1. **Authentication Settings:**
   - Go to Authentication → Settings
   - Ensure "Enable Email Signup" is ON
   - Check "Site URL" matches your app URL

2. **API Settings:**
   - Go to Settings → API
   - Verify "anon" key matches your `.env`
   - Check "URL" matches your `.env`

3. **Database:**
   - Go to Database → Tables
   - Ensure `profiles` table exists
   - Check RLS policies are set up

---

## 🔍 DIAGNOSTIC COMMANDS

### Check if environment variables are loaded:
```javascript
// In browser console:
console.log(import.meta.env.VITE_SUPABASE_URL);
console.log(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
```

### Test Supabase connection manually:
```javascript
// In browser console:
fetch('https://ibdzkidcpzbhhrltxuml.supabase.co/rest/v1/', {
  headers: {
    'apikey': 'your-anon-key-here'
  }
}).then(r => console.log('Status:', r.status));
```

---

## 🐛 COMMON ERROR MESSAGES

### "Failed to fetch"
- **Cause:** Cannot connect to Supabase
- **Solution:** Restart dev server, check Supabase status

### "Invalid API key"
- **Cause:** Wrong or expired API key
- **Solution:** Copy fresh key from Supabase dashboard

### "Email not confirmed"
- **Cause:** User hasn't verified email
- **Solution:** Check email inbox for confirmation link

### "User already registered"
- **Cause:** Email already exists
- **Solution:** Try logging in instead of signing up

### "Password should be at least 6 characters"
- **Cause:** Password too short
- **Solution:** Use longer password

---

## 📋 STEP-BY-STEP DEBUGGING

### Step 1: Check Console
```bash
# Open browser DevTools (F12)
# Look for errors in Console tab
# Look for diagnostic messages
```

### Step 2: Check Network Tab
```bash
# Open browser DevTools (F12)
# Go to Network tab
# Try to sign up
# Look for failed requests (red)
# Click on failed request to see details
```

### Step 3: Verify .env File
```bash
# In terminal:
cat .env

# Should show your environment variables
# If "No such file or directory", create .env file
```

### Step 4: Restart Everything
```bash
# Stop dev server (Ctrl+C)
# Clear terminal
# Restart dev server
npm run dev

# Refresh browser (Ctrl+Shift+R for hard refresh)
```

### Step 5: Check Supabase Dashboard
```bash
# Go to: https://supabase.com/dashboard
# Check project status
# Check authentication settings
# Check database tables
```

---

## 🚨 EMERGENCY FIXES

### Nuclear Option: Fresh Start
```bash
# 1. Stop dev server
# 2. Delete node_modules
rm -rf node_modules

# 3. Clear npm cache
npm cache clean --force

# 4. Reinstall dependencies
npm install

# 5. Verify .env file exists and is correct
cat .env

# 6. Restart dev server
npm run dev

# 7. Hard refresh browser (Ctrl+Shift+R)
```

### Create New Supabase Project
If your Supabase project is corrupted:
1. Go to https://supabase.com/dashboard
2. Create new project
3. Run migrations from `supabase/migrations/`
4. Update `.env` with new credentials
5. Restart dev server

---

## 📞 STILL NOT WORKING?

### Check These:

1. **Node.js version:**
   ```bash
   node --version
   # Should be v18 or higher
   ```

2. **npm version:**
   ```bash
   npm --version
   # Should be v9 or higher
   ```

3. **Port conflicts:**
   ```bash
   # If port 5173 is in use, kill the process
   # Windows:
   netstat -ano | findstr :5173
   taskkill /PID <PID> /F
   
   # Or use different port:
   npm run dev -- --port 3000
   ```

4. **Antivirus/Firewall:**
   - Temporarily disable to test
   - Add exception for Node.js and your project folder

---

## 💡 PREVENTION TIPS

### Always:
- ✅ Restart dev server after changing `.env`
- ✅ Check Supabase dashboard for project status
- ✅ Keep browser DevTools open to see errors
- ✅ Use hard refresh (Ctrl+Shift+R) after changes

### Never:
- ❌ Commit `.env` to git
- ❌ Share your API keys publicly
- ❌ Modify `.env` while server is running (without restart)
- ❌ Use production keys in development

---

## 📊 DIAGNOSTIC CHECKLIST

Before asking for help, verify:

- [ ] Dev server is running
- [ ] `.env` file exists in project root
- [ ] `.env` has correct Supabase credentials
- [ ] Restarted dev server after creating/modifying `.env`
- [ ] Supabase project is active (not paused)
- [ ] Browser console shows no errors
- [ ] Network tab shows no failed requests
- [ ] Can access Supabase dashboard
- [ ] Tried in incognito/private mode
- [ ] Tried different browser
- [ ] Checked firewall/antivirus settings

---

**Last Updated:** March 3, 2026
