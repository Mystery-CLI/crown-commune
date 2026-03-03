-- Add Comrades (Friends) System
-- Users must be comrades to send private messages

-- Create comrades table
CREATE TABLE IF NOT EXISTS public.comrades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comrade_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Prevent users from adding themselves
  CONSTRAINT different_users CHECK (user_id != comrade_id),
  -- Prevent duplicate requests
  UNIQUE(user_id, comrade_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_comrades_user_id ON public.comrades(user_id);
CREATE INDEX IF NOT EXISTS idx_comrades_comrade_id ON public.comrades(comrade_id);
CREATE INDEX IF NOT EXISTS idx_comrades_status ON public.comrades(status);

-- Enable RLS
ALTER TABLE public.comrades ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can view their own comrade requests" ON public.comrades;
DROP POLICY IF EXISTS "Users can send comrade requests" ON public.comrades;
DROP POLICY IF EXISTS "Users can update received requests" ON public.comrades;
DROP POLICY IF EXISTS "Users can delete their own requests" ON public.comrades;

-- RLS Policies
CREATE POLICY "Users can view their own comrade requests"
  ON public.comrades
  FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() = comrade_id);

CREATE POLICY "Users can send comrade requests"
  ON public.comrades
  FOR INSERT
  WITH CHECK (auth.uid() = user_id AND user_id != comrade_id);

CREATE POLICY "Users can update received requests"
  ON public.comrades
  FOR UPDATE
  USING (auth.uid() = comrade_id)
  WITH CHECK (auth.uid() = comrade_id);

CREATE POLICY "Users can delete their own requests"
  ON public.comrades
  FOR DELETE
  USING (auth.uid() = user_id);

-- Function to get comrades list
CREATE OR REPLACE FUNCTION public.get_comrades(user_id UUID)
RETURNS TABLE (
  comrade_id UUID,
  comrade_username TEXT,
  comrade_avatar_url TEXT,
  comrade_rank TEXT,
  comrade_is_vip BOOLEAN,
  status TEXT,
  is_online BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    CASE 
      WHEN c.user_id = user_id THEN c.comrade_id
      ELSE c.user_id
    END AS comrade_id,
    p.username,
    p.avatar_url,
    p.rank,
    p.is_vip,
    c.status,
    CASE 
      WHEN up.status = 'online' THEN true
      ELSE false
    END AS is_online
  FROM public.comrades c
  JOIN public.profiles p ON p.user_id = CASE 
    WHEN c.user_id = user_id THEN c.comrade_id
    ELSE c.user_id
  END
  LEFT JOIN public.user_presence up ON up.user_id = p.user_id
  WHERE (c.user_id = user_id OR c.comrade_id = user_id)
    AND c.status = 'accepted'
  ORDER BY is_online DESC, p.username ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to get pending comrade requests
CREATE OR REPLACE FUNCTION public.get_pending_comrade_requests(user_id UUID)
RETURNS TABLE (
  request_id UUID,
  requester_id UUID,
  requester_username TEXT,
  requester_avatar_url TEXT,
  requester_rank TEXT,
  requester_is_vip BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.user_id,
    p.username,
    p.avatar_url,
    p.rank,
    p.is_vip,
    c.created_at
  FROM public.comrades c
  JOIN public.profiles p ON p.user_id = c.user_id
  WHERE c.comrade_id = user_id
    AND c.status = 'pending'
  ORDER BY c.created_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to check if users are comrades
CREATE OR REPLACE FUNCTION public.are_comrades(user1_id UUID, user2_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.comrades
    WHERE ((user_id = user1_id AND comrade_id = user2_id)
       OR (user_id = user2_id AND comrade_id = user1_id))
      AND status = 'accepted'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_comrades(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_pending_comrade_requests(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.are_comrades(UUID, UUID) TO authenticated;

-- Update private messages policy to require comrade relationship
DROP POLICY IF EXISTS "Users can send messages" ON public.private_messages;

CREATE POLICY "Users can send messages"
  ON public.private_messages
  FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id 
    AND sender_id != receiver_id
    AND public.are_comrades(sender_id, receiver_id)
  );

-- Add comment
COMMENT ON TABLE public.comrades IS 'Stores comrade (friend) relationships between users';
