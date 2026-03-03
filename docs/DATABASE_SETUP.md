# Database Migration Guide

## Overview

This guide helps you set up or fix your Royal Kingdom Chat database using the consolidated migration file.

## The Problem with Current Migrations

Your `supabase/migrations/` folder has multiple migration files that:
1. **Create duplicate channels** - "Town Square" is created multiple times
2. **Have redundant operations** - Same tables/policies created in different files
3. **Contain unnecessary migrations** - Captcha-related migrations that don't actually do anything
4. **Lack proper error handling** - Will fail if run multiple times

## The Solution

I've created `COMPLETE_DATABASE_SETUP.sql` which:
- ✅ Consolidates all migrations into one file
- ✅ Uses `IF NOT EXISTS` to prevent errors
- ✅ Removes duplicate channels automatically
- ✅ Drops and recreates policies to ensure consistency
- ✅ Includes all features: profiles, channels, messages, reactions, typing indicators, presence, private messages
- ✅ Can be run multiple times safely (idempotent)

## How to Use

### Option 1: Fresh Database Setup (Recommended for New Projects)

1. **Backup your data** (if you have any important data)
2. Go to Supabase Dashboard → SQL Editor
3. Copy the entire contents of `COMPLETE_DATABASE_SETUP.sql`
4. Paste and run it
5. Done! Your database is fully set up

### Option 2: Fix Existing Database (Recommended for Your Case)

Since you already have data and users, follow these steps:

1. **Go to Supabase Dashboard → SQL Editor**

2. **Run this verification query first:**
```sql
-- Check what you currently have
SELECT 'Profiles' as table_name, COUNT(*) as count FROM profiles
UNION ALL
SELECT 'Channels', COUNT(*) FROM channels
UNION ALL
SELECT 'Messages', COUNT(*) FROM messages
UNION ALL
SELECT 'Private Messages', COUNT(*) FROM private_messages;

-- Check for duplicate channels
SELECT name, COUNT(*) as count 
FROM channels 
GROUP BY name 
HAVING COUNT(*) > 1;
```

3. **Run the complete setup:**
   - Copy all of `COMPLETE_DATABASE_SETUP.sql`
   - Paste into SQL Editor
   - Click Run
   - This will:
     - Add any missing tables/columns
     - Remove duplicate channels
     - Fix all policies
     - Add missing functions
     - Keep all your existing data

4. **Verify the fix:**
```sql
-- Should show only one Town Square
SELECT name, COUNT(*) as count 
FROM channels 
GROUP BY name 
ORDER BY name;

-- Check if private_messages table exists
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'private_messages';
```

## What Gets Fixed

### Tables Created/Updated
- ✅ `profiles` - User profiles with bio and avatar_url
- ✅ `channels` - Chat channels (duplicates removed)
- ✅ `messages` - Chat messages with editing support
- ✅ `message_reactions` - Emoji reactions
- ✅ `typing_indicators` - Real-time typing status
- ✅ `user_presence` - Online/offline status
- ✅ `private_messages` - Direct messaging

### Functions Created/Updated
- ✅ `handle_new_user()` - Auto-creates profile on signup
- ✅ `update_updated_at_column()` - Auto-updates timestamps
- ✅ `cleanup_typing_indicators()` - Removes old typing indicators
- ✅ `update_user_presence()` - Updates user online status
- ✅ `get_conversation_partners()` - Gets private message conversations
- ✅ `mark_messages_as_read()` - Marks messages as read

### Policies Created/Updated
All Row Level Security (RLS) policies are recreated to ensure consistency.

## After Running the Migration

1. **Refresh your app** - Hard refresh (Ctrl+Shift+R)
2. **Test features:**
   - Login/Signup should work
   - Only one Town Square should appear
   - Private Messages button should work
   - All modals should open properly
3. **Check for errors** in browser console (F12)

## Cleaning Up Old Migration Files

After successfully running `COMPLETE_DATABASE_SETUP.sql`, you can optionally clean up:

### Keep These Files:
- `COMPLETE_DATABASE_SETUP.sql` - Your master migration
- `supabase/config.toml` - Supabase configuration

### Can Delete (Optional):
All files in `supabase/migrations/` folder since they're now consolidated.

**Note:** If you're using Supabase CLI for migrations, keep the migration files but they won't need to be run again.

## Troubleshooting

### Error: "relation already exists"
This is normal - the script handles this with `IF NOT EXISTS`. The migration will continue.

### Error: "policy already exists"
This is normal - the script drops policies before recreating them.

### Error: "function already exists"
This is normal - the script uses `CREATE OR REPLACE FUNCTION`.

### Private Messages still not working
1. Verify the table exists: `SELECT * FROM private_messages LIMIT 1;`
2. Check browser console for errors
3. Hard refresh your app
4. Verify TypeScript types are updated (already done in previous fix)

### Duplicate channels still appearing
Run this query:
```sql
-- Remove duplicates manually
WITH ranked_channels AS (
  SELECT id, name, ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at ASC) as rn
  FROM channels
)
DELETE FROM channels WHERE id IN (SELECT id FROM ranked_channels WHERE rn > 1);
```

## Summary

1. ✅ Run `COMPLETE_DATABASE_SETUP.sql` in Supabase SQL Editor
2. ✅ Refresh your application
3. ✅ Test all features
4. ✅ Enjoy your fully functional Royal Kingdom Chat!

The migration is designed to be safe and can be run multiple times without breaking anything.
