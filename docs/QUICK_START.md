# Quick Start - New Supabase Project Setup

## ✅ Follow These Steps in Order

### 1. Get Your Supabase API Key

1. Go to: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/settings/api
2. Copy the **anon public** key (the long string)
3. Keep this tab open

---

### 2. Update .env File

1. Open `.env` file in your project
2. Replace `[YOUR-ANON-KEY-HERE]` with the key you just copied
3. Save the file

Your `.env` should look like:
```env
VITE_SUPABASE_PROJECT_ID="kjcktzoliaskkzzgxvut"
VITE_SUPABASE_URL="https://kjcktzoliaskkzzgxvut.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqY2t0em9saWFza2t6emd4dnV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDk1NTU1NTUsImV4cCI6MjAyNTEzMTU1NX0.ACTUAL_KEY_HERE"
```

---

### 3. Set Up Database

1. Go to: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/sql
2. Click **New Query**
3. Open the file `setup-database.sql` from your project
4. Copy ALL the SQL code
5. Paste it into the SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for "Success" message

---

### 4. Enable Email Authentication

1. Go to: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/auth/providers
2. Find **Email** provider
3. Toggle it to **ON**
4. Click **Save**

---

### 5. Set Site URL

1. Go to: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/auth/url-configuration
2. Set **Site URL** to: `http://localhost:5173`
3. Add to **Redirect URLs**: `http://localhost:5173/**`
4. Click **Save**

---

### 6. Restart Dev Server

```bash
# Stop the server (press Ctrl+C in terminal)
# Then restart:
npm run dev
```

---

### 7. Test the App

1. Open browser to: http://localhost:5173
2. Click "Join the Kingdom"
3. Enter email and password
4. Click "Join Kingdom"
5. Check your email for confirmation link (if enabled)

---

## 🎉 You're Done!

If everything worked:
- ✅ No "Failed to fetch" error
- ✅ Account created successfully
- ✅ Can login and see chat interface

---

## ❌ If Something Went Wrong

### "Failed to fetch" error?
1. Check `.env` file has the correct anon key
2. Restart dev server
3. Check browser console (F12) for errors

### "relation does not exist" error?
1. Go back to Step 3
2. Make sure you ran the entire SQL script
3. Check Database → Tables to verify tables exist

### Can't find anon key?
1. Go to: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/settings/api
2. Look for "Project API keys"
3. Copy the **anon** key (NOT service_role)

---

## 📚 More Help

- **Detailed Setup**: See `SUPABASE_SETUP.md`
- **Troubleshooting**: See `TROUBLESHOOTING.md`
- **Testing**: See `TESTING_CHECKLIST.md`

---

**Your Project Dashboard:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut
