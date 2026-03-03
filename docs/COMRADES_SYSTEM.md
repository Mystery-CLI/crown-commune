# Comrades (Friends) System Guide

## Overview

I've added a "Comrades" system to your Royal Kingdom Chat. Users must add each other as comrades before they can send private messages. This prevents spam and creates a more controlled messaging environment.

## What I Created

### 1. Database Migration: `add-comrades-system.sql`
Run this in Supabase SQL Editor to add:
- `comrades` table - Stores friend relationships
- RPC functions for managing comrades
- Updated private messages policy to require comrade relationship

### 2. React Hook: `src/hooks/useComrades.ts`
Manages all comrade-related operations:
- Send comrade requests
- Accept/reject requests
- Remove comrades
- Check comrade status
- Real-time updates

### 3. UI Component: `src/components/ComradesModal.tsx`
Modal showing:
- Pending comrade requests (with accept/reject buttons)
- List of accepted comrades
- Message button for each comrade
- Online status indicators

### 4. Updated Components:
- `ProfileViewModal.tsx` - Added "Add as Comrade" button
- `Sidebar.tsx` - Added "Comrades" button
- `types.ts` - Added comrades table types

## How It Works

1. **View Profile** - User clicks on another user's profile
2. **Add Comrade** - Clicks "Add as Comrade" button
3. **Request Sent** - Other user receives a pending request
4. **Accept/Reject** - Other user can accept or reject in Comrades modal
5. **Message** - Once accepted, users can send private messages

## Setup Instructions

### Step 1: Run Database Migration
```sql
-- In Supabase SQL Editor, run:
add-comrades-system.sql
```

### Step 2: Verify Setup
```sql
-- Check if comrades table exists
SELECT * FROM comrades LIMIT 1;

-- Check if functions exist
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('get_comrades', 'get_pending_comrade_requests', 'are_comrades');
```

### Step 3: Test the Feature
1. Refresh your app
2. Click on a user's profile
3. Click "Add as Comrade"
4. Have the other user check their Comrades modal
5. Accept the request
6. Try sending a private message

## Features

### Comrades Modal
- View all your comrades
- See pending requests
- Accept/reject requests
- Message comrades directly
- Remove comrades
- See online status

### Profile View
- "Add as Comrade" button for non-comrades
- "Send Private Message" button (only for comrades)
- Clear indication if you need to add someone as comrade first

### Sidebar
- New "Comrades" button
- Badge showing pending request count (optional enhancement)

## Security

- Users can only send messages to comrades
- RLS policies prevent unauthorized access
- Users can't add themselves as comrades
- Duplicate requests are prevented

## Database Schema

```sql
comrades table:
- id (UUID) - Primary key
- user_id (UUID) - User who sent request
- comrade_id (UUID) - User who received request
- status (TEXT) - 'pending', 'accepted', 'rejected'
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## Functions

1. `get_comrades(user_id)` - Get list of accepted comrades
2. `get_pending_comrade_requests(user_id)` - Get pending requests
3. `are_comrades(user1_id, user2_id)` - Check if two users are comrades

## Troubleshooting

### Can't send messages
- Make sure both users are comrades
- Check if comrade request was accepted
- Verify `are_comrades` function returns true

### Comrades button not working
- Check browser console for errors
- Verify migration ran successfully
- Hard refresh browser (Ctrl+Shift+R)

### TypeScript errors
- Types are already updated in `types.ts`
- Restart your dev server if needed

## Next Steps

Optional enhancements you can add:
1. Badge on Comrades button showing pending request count
2. Notifications when receiving comrade requests
3. Search/filter comrades list
4. Comrade suggestions based on mutual comrades
5. Block/unblock functionality

The system is ready to use once you run the migration!
