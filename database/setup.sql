-- ============================================================================
-- ROYAL KINGDOM CHAT - COMPLETE DATABASE SETUP
-- ============================================================================
-- This is a consolidated migration that sets up the entire database
-- Run this ONCE in a fresh database or use it to verify your setup
-- ============================================================================

-- ============================================================================
-- 1. PROFILES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  rank TEXT NOT NULL DEFAULT 'Peasant',
  xp INTEGER NOT NULL DEFAULT 0,
  is_vip BOOLEAN NOT NULL DEFAULT false,
  remaining_decrees INTEGER NOT NULL DEFAULT 3,
  bio TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT bio_length_check CHECK (char_length(bio) <= 500)
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;

-- Create policies
CREATE POLICY "Profiles are viewable by everyone" 
ON public.profiles 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_username ON public.profiles(username);
CREATE INDEX IF NOT EXISTS idx_profiles_avatar_url ON public.profiles(avatar_url);

-- Add comments
COMMENT ON COLUMN profiles.bio IS 'User biography, max 500 characters';
COMMENT ON COLUMN profiles.avatar_url IS 'URL or path to user avatar image';

-- ============================================================================
-- 2. CHANNELS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.channels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'public',
  min_rank_level INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Channels are viewable by everyone" ON public.channels;

-- Create policies for channels
CREATE POLICY "Channels are viewable by everyone" 
ON public.channels 
FOR SELECT 
USING (true);

-- Create index
CREATE INDEX IF NOT EXISTS idx_channels_type ON public.channels(type);
CREATE INDEX IF NOT EXISTS idx_channels_min_rank ON public.channels(min_rank_level);

-- ============================================================================
-- 3. MESSAGES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_decree BOOLEAN NOT NULL DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,
  edited_at TIMESTAMP WITH TIME ZONE,
  reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Messages are viewable by everyone" ON public.messages;
DROP POLICY IF EXISTS "Users can insert their own messages" ON public.messages;

-- Create policies for messages
CREATE POLICY "Messages are viewable by everyone" 
ON public.messages 
FOR SELECT 
USING (true);

CREATE POLICY "Users can insert their own messages" 
ON public.messages 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_messages_channel_id ON public.messages(channel_id);
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON public.messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);

-- ============================================================================
-- 4. MESSAGE REACTIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.message_reactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  emoji VARCHAR(10) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id, emoji)
);

-- Enable RLS
ALTER TABLE public.message_reactions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all reactions" ON public.message_reactions;
DROP POLICY IF EXISTS "Users can create their own reactions" ON public.message_reactions;
DROP POLICY IF EXISTS "Users can delete their own reactions" ON public.message_reactions;

-- Create policies
CREATE POLICY "Users can view all reactions" 
ON public.message_reactions 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own reactions" 
ON public.message_reactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reactions" 
ON public.message_reactions 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reactions_message_id ON public.message_reactions(message_id);

-- Enable realtime
ALTER TABLE public.message_reactions REPLICA IDENTITY FULL;

-- ============================================================================
-- 5. TYPING INDICATORS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.typing_indicators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  channel_id UUID NOT NULL REFERENCES public.channels(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(channel_id, user_id)
);

-- Enable RLS
ALTER TABLE public.typing_indicators ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view typing indicators in accessible channels" ON public.typing_indicators;
DROP POLICY IF EXISTS "Users can create their own typing indicators" ON public.typing_indicators;
DROP POLICY IF EXISTS "Users can update their own typing indicators" ON public.typing_indicators;
DROP POLICY IF EXISTS "Users can delete their own typing indicators" ON public.typing_indicators;

-- Create policies
CREATE POLICY "Users can view typing indicators in accessible channels" 
ON public.typing_indicators 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create their own typing indicators" 
ON public.typing_indicators 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own typing indicators" 
ON public.typing_indicators 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own typing indicators" 
ON public.typing_indicators 
FOR DELETE 
USING (auth.uid() = user_id);

-- Enable realtime
ALTER TABLE public.typing_indicators REPLICA IDENTITY FULL;

-- ============================================================================
-- 6. USER PRESENCE TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.user_presence (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'away', 'busy', 'offline')),
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_presence ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view all presence data" ON public.user_presence;
DROP POLICY IF EXISTS "Users can update their own presence" ON public.user_presence;

-- Create policies
CREATE POLICY "Users can view all presence data" 
ON public.user_presence 
FOR SELECT 
USING (true);

CREATE POLICY "Users can update their own presence" 
ON public.user_presence 
FOR ALL 
USING (auth.uid() = user_id);

-- Enable realtime
ALTER TABLE public.user_presence REPLICA IDENTITY FULL;

-- ============================================================================
-- 7. PRIVATE MESSAGES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.private_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT different_users CHECK (sender_id != receiver_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_private_messages_sender ON public.private_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_receiver ON public.private_messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_conversation ON public.private_messages(sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_created_at ON public.private_messages(created_at DESC);

-- Enable RLS
ALTER TABLE public.private_messages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own messages" ON public.private_messages;
DROP POLICY IF EXISTS "Users can send messages" ON public.private_messages;
DROP POLICY IF EXISTS "Users can update received messages" ON public.private_messages;
DROP POLICY IF EXISTS "Users can delete sent messages" ON public.private_messages;

-- Create policies
CREATE POLICY "Users can view their own messages"
  ON public.private_messages
  FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
  ON public.private_messages
  FOR INSERT
  WITH CHECK (auth.uid() = sender_id AND sender_id != receiver_id);

CREATE POLICY "Users can update received messages"
  ON public.private_messages
  FOR UPDATE
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

CREATE POLICY "Users can delete sent messages"
  ON public.private_messages
  FOR DELETE
  USING (auth.uid() = sender_id);

-- Add comment
COMMENT ON TABLE public.private_messages IS 'Stores private direct messages between users';

-- ============================================================================
-- 8. FUNCTIONS
-- ============================================================================

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, bio, avatar_url)
  VALUES (
    NEW.id, 
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'bio', NULL),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to clean up old typing indicators
CREATE OR REPLACE FUNCTION public.cleanup_typing_indicators()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.typing_indicators 
  WHERE updated_at < now() - interval '10 seconds';
END;
$$;

-- Function to update user presence
CREATE OR REPLACE FUNCTION public.update_user_presence(new_status TEXT DEFAULT 'online')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_presence (user_id, status, last_seen, updated_at)
  VALUES (auth.uid(), new_status, now(), now())
  ON CONFLICT (user_id) 
  DO UPDATE SET 
    status = EXCLUDED.status,
    last_seen = now(),
    updated_at = now();
END;
$$;

-- Function to get conversation partners
CREATE OR REPLACE FUNCTION public.get_conversation_partners(user_id UUID)
RETURNS TABLE (
  partner_id UUID,
  partner_username TEXT,
  partner_avatar_url TEXT,
  partner_rank TEXT,
  partner_is_vip BOOLEAN,
  last_message_content TEXT,
  last_message_time TIMESTAMP WITH TIME ZONE,
  unread_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  WITH conversations AS (
    SELECT DISTINCT
      CASE 
        WHEN pm.sender_id = user_id THEN pm.receiver_id
        ELSE pm.sender_id
      END AS other_user_id
    FROM private_messages pm
    WHERE pm.sender_id = user_id OR pm.receiver_id = user_id
  ),
  last_messages AS (
    SELECT DISTINCT ON (
      CASE 
        WHEN pm.sender_id = user_id THEN pm.receiver_id
        ELSE pm.sender_id
      END
    )
      CASE 
        WHEN pm.sender_id = user_id THEN pm.receiver_id
        ELSE pm.sender_id
      END AS other_user_id,
      pm.content,
      pm.created_at
    FROM private_messages pm
    WHERE pm.sender_id = user_id OR pm.receiver_id = user_id
    ORDER BY 
      CASE 
        WHEN pm.sender_id = user_id THEN pm.receiver_id
        ELSE pm.sender_id
      END,
      pm.created_at DESC
  ),
  unread_counts AS (
    SELECT 
      pm.sender_id AS other_user_id,
      COUNT(*) AS unread_count
    FROM private_messages pm
    WHERE pm.receiver_id = user_id AND pm.is_read = FALSE
    GROUP BY pm.sender_id
  )
  SELECT 
    c.other_user_id,
    p.username,
    p.avatar_url,
    p.rank,
    p.is_vip,
    lm.content,
    lm.created_at,
    COALESCE(uc.unread_count, 0)
  FROM conversations c
  JOIN profiles p ON p.user_id = c.other_user_id
  LEFT JOIN last_messages lm ON lm.other_user_id = c.other_user_id
  LEFT JOIN unread_counts uc ON uc.other_user_id = c.other_user_id
  ORDER BY lm.created_at DESC NULLS LAST;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to mark messages as read
CREATE OR REPLACE FUNCTION public.mark_messages_as_read(
  p_sender_id UUID,
  p_receiver_id UUID
)
RETURNS void AS $$
BEGIN
  UPDATE private_messages
  SET is_read = TRUE, updated_at = NOW()
  WHERE sender_id = p_sender_id 
    AND receiver_id = p_receiver_id 
    AND is_read = FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_conversation_partners(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.mark_messages_as_read(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_typing_indicators() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_user_presence(TEXT) TO authenticated;

-- ============================================================================
-- 9. TRIGGERS
-- ============================================================================

-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS update_profiles_updated_at ON public.profiles;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for new user registration
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 10. INSERT DEFAULT CHANNELS (ONLY IF NOT EXISTS)
-- ============================================================================

-- Remove duplicate channels first
WITH ranked_channels AS (
  SELECT 
    id,
    name,
    ROW_NUMBER() OVER (PARTITION BY name ORDER BY created_at ASC) as rn
  FROM public.channels
)
DELETE FROM public.channels
WHERE id IN (
  SELECT id FROM ranked_channels WHERE rn > 1
);

-- Insert channels only if they don't exist
INSERT INTO public.channels (name, description, type, min_rank_level) 
SELECT * FROM (VALUES
  -- Public Channels (Rank 0-2)
  ('Town Square', 'Main gathering place for all citizens', 'public', 0),
  ('Trading Post', 'Buy, sell, and trade with fellow citizens', 'public', 0),
  ('Tavern', 'Casual conversations and kingdom gossip', 'public', 1),
  ('Market Plaza', 'Commerce and business discussions', 'public', 2),
  ('Guild Hall', 'Form and manage guilds and alliances', 'public', 2),
  
  -- Knight Channels (Rank 3-4)
  ('Knights Hall', 'Discussions for knights and warriors', 'knight', 3),
  ('Quest Board', 'Share and organize kingdom quests', 'knight', 3),
  ('War Council', 'Strategic military discussions', 'knight', 4),
  ('Noble Assembly', 'Baron-level governance discussions', 'noble', 4),
  
  -- VIP Channels (Rank 5-6)
  ('VIP Lounge', 'Exclusive discussions for Earl+ members', 'vip', 5),
  ('Royal Gardens', 'Refined conversations among nobility', 'vip', 5),
  ('Treasury Council', 'Economic and financial discussions', 'vip', 6),
  ('Court of Honor', 'Marquis-level ceremonial matters', 'vip', 6),
  
  -- Exclusive Royal Channels (Rank 7+)
  ('Inner Circle', 'Duke and above exclusive discussions', 'exclusive', 7),
  ('Royal Council', 'High-level kingdom governance', 'exclusive', 8),
  ('Crown Chamber', 'Ultimate authority discussions for royalty', 'exclusive', 9),
  
  -- Special Purpose Channels
  ('Announcements', 'Official kingdom announcements', 'official', 0),
  ('Help & Support', 'Get help navigating the kingdom', 'support', 0),
  ('Events & Festivals', 'Kingdom events and celebrations', 'events', 1),
  ('Archives', 'Historical records and lore', 'archive', 3),
  ('Diplomatic Relations', 'External kingdom affairs', 'diplomatic', 5)
) AS v(name, description, type, min_rank_level)
WHERE NOT EXISTS (
  SELECT 1 FROM public.channels WHERE channels.name = v.name
);

-- ============================================================================
-- 11. CREATE SYSTEM USER AND WELCOME MESSAGES (OPTIONAL)
-- ============================================================================

-- Note: This section creates a system user for announcements
-- Only run this if you want welcome messages in your channels
-- Comment out if not needed

DO $$
DECLARE
    system_user_exists boolean;
    announcements_id uuid;
    town_square_id uuid;
    help_support_id uuid;
    system_user_id uuid := '00000000-0000-0000-0000-000000000000';
BEGIN
    -- Check if system user already exists
    SELECT EXISTS (
        SELECT 1 FROM auth.users WHERE id = system_user_id
    ) INTO system_user_exists;

    -- Create system user if it doesn't exist (trigger will auto-create profile)
    IF NOT system_user_exists THEN
        INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data)
        VALUES (
          system_user_id,
          'system@kingdom.com',
          '$2a$10$abc123def456ghi789jkl012',
          now(),
          now(),
          now(),
          '{"username": "Kingdom Herald"}'::jsonb
        );
    END IF;
    
    -- Update or insert the system profile with custom values
    INSERT INTO public.profiles (user_id, username, rank, xp, is_vip, remaining_decrees)
    VALUES (system_user_id, 'Kingdom Herald', 'King', 999999, true, 999)
    ON CONFLICT (user_id) 
    DO UPDATE SET 
        username = 'Kingdom Herald',
        rank = 'King',
        xp = 999999,
        is_vip = true,
        remaining_decrees = 999;

    -- Get channel IDs
    SELECT id INTO announcements_id FROM public.channels WHERE name = 'Announcements';
    SELECT id INTO town_square_id FROM public.channels WHERE name = 'Town Square';
    SELECT id INTO help_support_id FROM public.channels WHERE name = 'Help & Support';

    -- Add welcome messages (only if they don't exist)
    IF announcements_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.messages WHERE channel_id = announcements_id
    ) THEN
        INSERT INTO public.messages (channel_id, user_id, content, is_decree) VALUES
        (announcements_id, system_user_id, 'Welcome to the Kingdom! 👑 Your adventure begins here. Explore different channels, gain XP, and rise through the ranks!', true);
    END IF;

    IF town_square_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.messages WHERE channel_id = town_square_id
    ) THEN
        INSERT INTO public.messages (channel_id, user_id, content, is_decree) VALUES
        (town_square_id, system_user_id, 'Welcome to the main gathering place! This is where all citizens can chat and get to know each other.', false);
    END IF;

    IF help_support_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.messages WHERE channel_id = help_support_id
    ) THEN
        INSERT INTO public.messages (channel_id, user_id, content, is_decree) VALUES
        (help_support_id, system_user_id, '❓ Need help navigating the kingdom? Ask your questions here!', false);
    END IF;
END $$;

-- ============================================================================
-- SETUP COMPLETE!
-- ============================================================================
-- Your Royal Kingdom Chat database is now fully configured.
-- All tables, policies, functions, and triggers are in place.
-- ============================================================================
