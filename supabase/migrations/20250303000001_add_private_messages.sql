-- Private Messages Feature
-- Allows users to send direct messages to each other

-- Create private_messages table
CREATE TABLE IF NOT EXISTS private_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent users from messaging themselves
  CONSTRAINT different_users CHECK (sender_id != receiver_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_private_messages_sender ON private_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_receiver ON private_messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_conversation ON private_messages(sender_id, receiver_id);
CREATE INDEX IF NOT EXISTS idx_private_messages_created_at ON private_messages(created_at DESC);

-- Enable Row Level Security
ALTER TABLE private_messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for private_messages
-- Users can view messages they sent or received
CREATE POLICY "Users can view their own messages"
  ON private_messages
  FOR SELECT
  USING (
    auth.uid() = sender_id OR auth.uid() = receiver_id
  );

-- Users can send messages to any other user
CREATE POLICY "Users can send messages"
  ON private_messages
  FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND sender_id != receiver_id
  );

-- Users can update (mark as read) messages sent to them
CREATE POLICY "Users can update received messages"
  ON private_messages
  FOR UPDATE
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- Users can delete their own sent messages
CREATE POLICY "Users can delete sent messages"
  ON private_messages
  FOR DELETE
  USING (auth.uid() = sender_id);

-- Create a function to get conversation partners (users you've messaged with)
CREATE OR REPLACE FUNCTION get_conversation_partners(user_id UUID)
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to mark messages as read
CREATE OR REPLACE FUNCTION mark_messages_as_read(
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_conversation_partners(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION mark_messages_as_read(UUID, UUID) TO authenticated;

-- Add comment
COMMENT ON TABLE private_messages IS 'Stores private direct messages between users';
