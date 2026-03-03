import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { ArrowLeft, Save, User, Crown } from "lucide-react";
import { RANKS } from "@/types";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { MedievalAvatar, getAvatarType } from "@/components/MedievalAvatar";

// Available avatars organized by rank level
const AVATARS_BY_RANK = {
  1: [ // Peasant
    { id: 'peasant-1', url: 'avatar:peasant-1', name: 'Peasant Worker' },
    { id: 'peasant-2', url: 'avatar:peasant-2', name: 'Peasant Farmer' },
    { id: 'peasant-3', url: 'avatar:peasant-3', name: 'Peasant Villager' },
  ],
  2: [ // Citizen
    { id: 'citizen-1', url: 'avatar:citizen-1', name: 'Town Citizen' },
    { id: 'citizen-2', url: 'avatar:citizen-2', name: 'Merchant' },
  ],
  3: [ // Knight
    { id: 'knight-1', url: 'avatar:knight-1', name: 'Knight' },
    { id: 'knight-2', url: 'avatar:knight-2', name: 'Noble Knight' },
  ],
  4: [ // Baron
    { id: 'warrior-1', url: 'avatar:warrior-1', name: 'Warrior' },
    { id: 'paladin-1', url: 'avatar:paladin-1', name: 'Paladin' },
  ],
  5: [ // Earl (VIP)
    { id: 'wizard-1', url: 'avatar:wizard-1', name: 'Wizard' },
    { id: 'mage-1', url: 'avatar:mage-1', name: 'Mage' },
  ],
  6: [ // Marquis (VIP)
    { id: 'archer-1', url: 'avatar:archer-1', name: 'Royal Archer' },
    { id: 'rogue-1', url: 'avatar:rogue-1', name: 'Shadow Rogue' },
  ],
  7: [ // Duke (VIP)
    { id: 'cleric-1', url: 'avatar:cleric-1', name: 'High Cleric' },
    { id: 'bard-1', url: 'avatar:bard-1', name: 'Royal Bard' },
  ],
  8: [ // Prince (VIP)
    { id: 'druid-1', url: 'avatar:druid-1', name: 'Arch Druid' },
    { id: 'monk-1', url: 'avatar:monk-1', name: 'Grand Master' },
  ],
  9: [ // King (VIP)
    { id: 'king-1', url: 'avatar:king-1', name: 'The King' },
    { id: 'king-2', url: 'avatar:king-2', name: 'The Emperor' },
  ],
};

interface ProfileData {
  username: string;
  bio: string;
  avatar_url: string;
  rank: string;
  xp: number;
  is_vip: boolean;
}

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, bio, avatar_url, rank, xp, is_vip')
        .eq('user_id', user!.id)
        .single();

      if (error) throw error;

      if (data) {
        setProfile(data);
        setUsername(data.username);
        setBio(data.bio || "");
        setSelectedAvatar(data.avatar_url || "");
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading profile:', error);
      }
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!username.trim()) {
      toast.error("Username cannot be empty");
      return;
    }

    if (username.length < 3) {
      toast.error("Username must be at least 3 characters");
      return;
    }

    if (username.length > 20) {
      toast.error("Username must be less than 20 characters");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: username.trim(),
          bio: bio.trim(),
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user!.id);

      if (error) throw error;

      toast.success("Profile updated successfully!");
      setHasChanges(false);
      loadProfile(); // Reload to get fresh data
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('Error saving profile:', error);
      }
      
      if (error.code === '23505') {
        toast.error("Username already taken");
      } else {
        toast.error("Failed to save profile");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (avatarUrl: string) => {
    setSelectedAvatar(avatarUrl);
    
    // Save avatar immediately
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user!.id);

      if (error) throw error;

      toast.success("Avatar updated!");
      
      // Update local profile state
      if (profile) {
        setProfile({ ...profile, avatar_url: avatarUrl });
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error updating avatar:', error);
      }
      toast.error("Failed to update avatar");
      // Revert on error
      setSelectedAvatar(profile?.avatar_url || "");
    }
  };

  const handleChange = () => {
    setHasChanges(true);
  };

  if (!authLoading && !user) {
    return <Navigate to="/auth" replace />;
  }

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Profile not found</p>
      </div>
    );
  }

  const rank = RANKS[profile.rank.toLowerCase() as keyof typeof RANKS] || RANKS.peasant;

  // Get available avatars for current rank and all lower ranks
  const getAvailableAvatars = () => {
    const availableAvatars = [];
    for (let level = 1; level <= rank.level; level++) {
      if (AVATARS_BY_RANK[level as keyof typeof AVATARS_BY_RANK]) {
        availableAvatars.push(...AVATARS_BY_RANK[level as keyof typeof AVATARS_BY_RANK]);
      }
    }
    return availableAvatars;
  };

  const availableAvatars = getAvailableAvatars();
  const lockedAvatars = [];
  
  // Get locked avatars (higher ranks)
  for (let level = rank.level + 1; level <= 9; level++) {
    if (AVATARS_BY_RANK[level as keyof typeof AVATARS_BY_RANK]) {
      lockedAvatars.push(...AVATARS_BY_RANK[level as keyof typeof AVATARS_BY_RANK].map(avatar => ({
        ...avatar,
        requiredLevel: level,
        requiredRank: Object.values(RANKS).find(r => r.level === level)?.name || 'Unknown'
      })));
    }
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => window.history.back()}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        {/* Profile Header Card */}
        <Card>
          <CardHeader>
            <div className="flex items-start gap-6">
              {/* Live Avatar Preview */}
              <div className="flex flex-col items-center gap-3">
                {getAvatarType(selectedAvatar) ? (
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary shadow-lg ring-2 ring-primary/20">
                    <MedievalAvatar type={getAvatarType(selectedAvatar)!} />
                  </div>
                ) : (
                  <Avatar className="w-24 h-24 border-4 border-primary shadow-lg ring-2 ring-primary/20">
                    <AvatarImage src={selectedAvatar} alt={username} />
                    <AvatarFallback className="text-3xl font-display bg-gradient-to-br from-primary/30 to-accent/30">
                      {username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                )}
                <p className="text-xs text-muted-foreground text-center">
                  Current Avatar
                </p>
              </div>
              
              <div className="flex-1">
                <CardTitle className="font-display text-2xl">{username}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-2">
                  <Badge className={`bg-${rank.color}`}>
                    {rank.name}
                  </Badge>
                  {profile.is_vip && (
                    <Badge variant="outline" className="gap-1">
                      <Crown className="w-3 h-3" />
                      VIP
                    </Badge>
                  )}
                </CardDescription>
                <div className="mt-2 text-sm text-muted-foreground">
                  {profile.xp.toLocaleString()} XP
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Edit Profile Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Edit Profile
            </CardTitle>
            <CardDescription>
              Customize your profile information
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  handleChange();
                }}
                placeholder="Enter your username"
                maxLength={20}
              />
              <p className="text-xs text-muted-foreground">
                3-20 characters. This is how others will see you.
              </p>
            </div>

            <Separator />

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  handleChange();
                }}
                placeholder="Tell others about yourself..."
                rows={4}
                maxLength={500}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                {bio.length}/500 characters
              </p>
            </div>

            <Separator />

            {/* Avatar Selection */}
            <div className="space-y-4">
              <div>
                <Label>Choose Avatar</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Unlock more avatars by ranking up!
                </p>
              </div>
              
              {/* Available Avatars */}
              <div>
                <h4 className="text-sm font-medium mb-3">Available Avatars</h4>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                  {availableAvatars.map((avatar) => (
                    <button
                      key={avatar.id}
                      onClick={() => handleAvatarChange(avatar.url)}
                      className={`relative group rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                        selectedAvatar === avatar.url
                          ? 'border-primary ring-2 ring-primary ring-offset-2 ring-offset-background'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="aspect-square">
                        <MedievalAvatar type={avatar.id} />
                      </div>
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                        <span className="text-xs text-white font-medium text-center leading-tight">
                          {avatar.name}
                        </span>
                      </div>
                      {selectedAvatar === avatar.url && (
                        <div className="absolute top-1 right-1 bg-primary text-primary-foreground rounded-full p-1 shadow-lg">
                          <Crown className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Locked Avatars */}
              {lockedAvatars.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium mb-3 text-muted-foreground">
                    Locked Avatars (Rank Up to Unlock)
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
                    {lockedAvatars.map((avatar) => (
                      <div
                        key={avatar.id}
                        className="relative rounded-lg overflow-hidden border-2 border-border opacity-60 cursor-not-allowed"
                        title={`Requires ${avatar.requiredRank} rank`}
                      >
                        <div className="aspect-square grayscale">
                          <MedievalAvatar type={avatar.id} />
                        </div>
                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center p-2">
                          <Crown className="w-4 h-4 text-muted-foreground mb-1" />
                          <span className="text-xs text-muted-foreground font-medium text-center leading-tight">
                            {avatar.requiredRank}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Rank Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5" />
              Rank Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Current Rank</span>
              <Badge className={`bg-${rank.color}`}>{rank.name}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Experience</span>
              <span className="font-medium">{profile.xp.toLocaleString()} XP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">VIP Status</span>
              <span className="font-medium">{profile.is_vip ? 'Active' : 'Inactive'}</span>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Privileges</h4>
              <ul className="space-y-1">
                {rank.privileges.map((privilege, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    {privilege}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
