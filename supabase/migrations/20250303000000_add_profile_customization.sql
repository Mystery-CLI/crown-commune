-- Add bio and avatar_url columns to profiles table
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS bio TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Add check constraint for bio length
ALTER TABLE profiles 
ADD CONSTRAINT bio_length_check CHECK (char_length(bio) <= 500);

-- Create index on avatar_url for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_avatar_url ON profiles(avatar_url);

-- Update RLS policies to allow users to update their own bio and avatar
-- (Existing policies should already allow this, but let's make sure)

-- Comment for documentation
COMMENT ON COLUMN profiles.bio IS 'User biography, max 500 characters';
COMMENT ON COLUMN profiles.avatar_url IS 'URL or path to user avatar image';
