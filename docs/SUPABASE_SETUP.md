# Supabase Setup Guide - Royal Kingdom Chat

## 🚀 Quick Setup for New Supabase Project

Your new project ID: `kjcktzoliaskkzzgxvut`

---

## Step 1: Get Your API Keys

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut

2. Click on **Settings** (gear icon in sidebar)

3. Click on **API** in the settings menu

4. You'll see two important keys:
   - **Project URL**: `https://kjcktzoliaskkzzgxvut.supabase.co`
   - **anon public key**: A long string starting with `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

5. Copy the **anon public** key (NOT the service_role key!)

---

## Step 2: Update Your .env File

Open your `.env` file and replace `[YOUR-ANON-KEY-HERE]` with the actual anon key:

```env
VITE_SUPABASE_PROJECT_ID="kjcktzoliaskkzzgxvut"
VITE_SUPABASE_URL="https://kjcktzoliaskkzzgxvut.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqY2t0em9saWFza2t6emd4dnV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDk1NTU1NTUsImV4cCI6MjAyNTEzMTU1NX0.YOUR_ACTUAL_KEY_HERE"
```

---

## Step 3: Set Up Database Tables

You need to run the migrations to create the necessary tables.

### Option A: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Link to your project
supabase link --project-ref kjcktzoliaskkzzgxvut

# Push migrations
supabase db push
```

### Option B: Manual SQL Execution

1. Go to **SQL Editor** in Supabase Dashboard
2. Run each migration file in order:

#### Migration 1: Create profiles table
```sql
-- File: supabase/migrations/20250826130828_64fa4b13-6195-4727-8e8d-96ba3e0dd102.sql
```

#### Migration 2: Create channels table
```sql
-- File: supabase/migrations/20250826130921_d8545ba8-73f7-4a4b-bce7-344cafbf73fa.sql
```

#### Migration 3: Create messages table
```sql
-- File: supabase/migrations/20250827095741_a926be0e-ad2e-4475-9560-702909f1b17f.sql
```

#### Migration 4: Create user_presence table
```sql
-- File: supabase/migrations/20250828085325_17e1e930-a82a-41ab-b4de-ff8bc14caf55.sql
```

#### Migration 5: Create typing_indicators table
```sql
-- File: supabase/migrations/20250828085923_b2036557-e4f0-4bcf-86ff-8cdf2c732ee8.sql
```

#### Migration 6: Create message_reactions table
```sql
-- File: supabase/migrations/20250828085942_7c57f251-efe5-4ef9-b10f-60420618e907.sql
```

#### Migration 7: Additional functions
```sql
-- File: supabase/migrations/20250829102910_97034a4f-e514-4a8f-9362-ea14324213a6.sql
```

#### Migration 8: Final setup
```sql
-- File: supabase/migrations/20250829103238_d228872b-cc9a-4c3d-8869-5050b9d87bf2.sql
```

---

## Step 4: Enable Authentication

1. Go to **Authentication** → **Providers** in Supabase Dashboard

2. Enable **Email** provider:
   - Toggle "Enable Email provider" to ON
   - Enable "Confirm email" (recommended)
   - Save changes

3. Configure **Email Templates** (optional):
   - Go to Authentication → Email Templates
   - Customize confirmation email if desired

---

## Step 5: Configure Site URL

1. Go to **Authentication** → **URL Configuration**

2. Set **Site URL** to your development URL:
   ```
   http://localhost:5173
   ```

3. Add **Redirect URLs**:
   ```
   http://localhost:5173
   http://localhost:5173/**
   ```

---

## Step 6: Set Up Row Level Security (RLS)

The migrations should have set up RLS policies, but verify:

1. Go to **Authentication** → **Policies**

2. Check that policies exist for:
   - `profiles` table
   - `messages` table
   - `channels` table
   - `user_presence` table
   - `typing_indicators` table
   - `message_reactions` table

If policies are missing, you'll need to create them.

---

## Step 7: Restart Your Dev Server

```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

---

## Step 8: Test the Connection

1. Open your browser to http://localhost:5173
2. Open DevTools (F12) → Console
3. Look for diagnostic messages:
   - "✅ Supabase is reachable"
   - "✅ Environment Variables Set"

4. Try to create an account

---

## 🔍 Verification Checklist

Before testing, ensure:

- [ ] Copied anon key from Supabase Dashboard
- [ ] Updated `.env` file with new credentials
- [ ] Ran all database migrations
- [ ] Enabled Email authentication
- [ ] Set Site URL to http://localhost:5173
- [ ] Restarted dev server
- [ ] Browser console shows no errors

---

## 🐛 Troubleshooting

### "Failed to fetch" error
- Verify anon key is correct (copy from dashboard)
- Restart dev server
- Check browser console for diagnostics

### "relation does not exist" error
- Run database migrations
- Check tables exist in Database → Tables

### "Email not confirmed" error
- Check email inbox for confirmation link
- Or disable email confirmation in Auth settings

### "Invalid API key" error
- Make sure you copied the **anon** key, not service_role
- Check for extra spaces in .env file

---

## 📋 Quick Reference

**Dashboard URL:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut

**API Settings:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/settings/api

**SQL Editor:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/sql

**Authentication:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/auth/users

**Database Tables:**
https://supabase.com/dashboard/project/kjcktzoliaskkzzgxvut/database/tables

---

## 🎯 Next Steps After Setup

1. Create a test account
2. Send a test message
3. Test real-time features
4. Verify presence tracking works
5. Test message reactions

---

**Need Help?** Check `TROUBLESHOOTING.md` for common issues and solutions.
