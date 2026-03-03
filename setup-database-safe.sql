-- Royal Kingdom Chat - Safe Database Setup
-- This script checks what exists and only creates missing items
-- Safe to run multiple times

-- ============================================
-- STEP 1: Create tables (only if they don't exist)
-- ============================================

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  username TEXT NOT NULL,
  rank TEXT DEFAULT 'peasant' NOT NULL,
  xp INTEGER DEFAULT 0 NOT NULL,
  is_vip BOOLEAN DEFAULT false NOT NULL,
  remaining_decrees INTEGER DEFAULT 3 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Channels table
CREATE TABLE IF NOT EXISTS channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  type TEXT DEFAULT 'public' NOT NULL,
  min_rank_level INTEGER DEFAULT 1 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  is_decree BOOLEAN DEFAULT false NOT NULL,
  is_deleted BOOLEAN DEFAULT false NOT NULL,
  reply_to_id UUID REFERENCES messages(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  edited_at TIMESTAMPTZ
);

-- User presence table
CREATE TABLE IF NOT EXISTS user_presence (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'offline' NOT NULL,
  last_seen TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Typing indicators table
CREATE TABLE IF NOT EXISTS typing_indicators (
  channel_id UUID REFERENCES channels(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  PRIMARY KEY (channel_id, user_id)
);

-- Message reactions table
CREATE TABLE IF NOT EXISTS message_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id UUID REFERENCES messages(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(message_id, user_id, emoji)
);

-- ============================================
-- STEP 2: Enable RLS (safe to run multiple times)
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 3: Create policies (with DROP IF EXISTS)
-- ============================================

-- Profiles policies
DROP POLICY IF EXISTS "Users can view all profiles" ON profiles;
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Channels policies
DROP POLICY IF EXISTS "Users can view channels they have access to" ON channels;
CREATE POLICY "Users can view channels they have access to"
  ON channels FOR SELECT
  USING (true);

-- Messages policies
DROP POLICY IF EXISTS "Users can view messages in accessible channels" ON messages;
CREATE POLICY "Users can view messages in accessible channels"
  ON messages FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can insert messages" ON messages;
CREATE POLICY "Users can insert messages"
  ON messages FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own messages" ON messages;
CREATE POLICY "Users can update own messages"
  ON messages FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own messages" ON messages;
CREATE POLICY "Users can delete own messages"
  ON messages FOR DELETE
  USING (auth.uid() = user_id);

-- User presence policies
DROP POLICY IF EXISTS "Users can view all presence" ON user_presence;
CREATE POLICY "Users can view all presence"
  ON user_presence FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can update own presence" ON user_presence;
CREATE POLICY "Users can update own presence"
  ON user_presence FOR UPDATE
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own presence" ON user_presence;
CREATE POLICY "Users can insert own presence"
  ON user_presence FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Typing indicators policies
DROP POLICY IF EXISTS "Users can view typing indicators" ON typing_indicators;
CREATE POLICY "Users can view typing indicators"
  ON typing_indicators FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can manage own typing indicator" ON typing_indicators;
CREATE POLICY "Users can manage own typing indicator"
  ON typing_indicators FOR ALL
  USING (auth.uid() = user_id);

-- Message reactions policies
DROP POLICY IF EXISTS "Users can view all reactions" ON message_reactions;
CREATE POLICY "Users can view all reactions"
  ON message_reactions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Users can add reactions" ON message_reactions;
CREATE POLICY "Users can add reactions"
  ON message_reactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own reactions" ON message_reactions;
CREATE POLICY "Users can remove own reactions"
  ON message_reactions FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- STEP 4: Create indexes (IF NOT EXISTS)
-- ============================================

CREATE INDEX IF NOT EXISTS messages_channel_id_idx ON messages(channel_id);
CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages(created_at DESC);
CREATE INDEX IF NOT EXISTS message_reactions_message_id_idx ON message_reactions(message_id);

-- ============================================
-- STEP 5: Insert default channels (if not exist)
-- ============================================

INSERT INTO channels (name, description, type, min_rank_level) 
SELECT * FROM (VALUES
  ('Town Square', 'General chat for all citizens', 'public', 1),
  ('Knight''s Hall', 'Discussion for knights and above', 'public', 3),
  ('Noble Chamber', 'VIP lounge for earls and above', 'vip', 5),
  ('Royal Court', 'Exclusive chamber for dukes and above', 'exclusive', 7),
  ('Help & Support', 'Get help from the kingdom staff', 'public', 1),
  ('Trading Post', 'Buy, sell, and trade items', 'public', 2),
  ('Quest Board', 'Find and complete quests', 'public', 2)
) AS v(name, description, type, min_rank_level)
WHERE NOT EXISTS (
  SELECT 1 FROM channels WHERE channels.name = v.name
);

-- ============================================
-- STEP 6: Create functions (OR REPLACE is safe)
-- ============================================

-- Function to update user presence
CREATE OR REPLACE FUNCTION update_user_presence(new_status TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO user_presence (user_id, status, last_seen, updated_at)
  VALUES (auth.uid(), new_status, now(), now())
  ON CONFLICT (user_id)
  DO UPDATE SET
    status = new_status,
    last_seen = now(),
    updated_at = now();
END;
$$;

-- Function to cleanup old typing indicators
CREATE OR REPLACE FUNCTION cleanup_typing_indicators()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM typing_indicators
  WHERE updated_at < now() - interval '10 seconds';
END;
$$;

-- Function to create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO profiles (user_id, username, rank, xp, is_vip, remaining_decrees)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    'peasant',
    0,
    false,
    3
  );
  RETURN NEW;
END;
$$;

-- ============================================
-- STEP 7: Create trigger (drop and recreate)
-- ============================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- STEP 8: Enable Realtime (safe to run multiple times)
-- ============================================

-- Note: This might fail if already added, but that's OK
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE messages;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE typing_indicators;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE message_reactions;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE user_presence;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- ============================================
-- DONE! Show summary
-- ============================================

SELECT 
  '✅ Setup complete!' as status,
  (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('profiles', 'channels', 'messages', 'user_presence', 'typing_indicators', 'message_reactions')) as tables_created,
  (SELECT COUNT(*) FROM channels) as channels_count,
  (SELECT COUNT(*) FROM profiles) as profiles_count;
