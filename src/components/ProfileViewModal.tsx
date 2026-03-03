import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { MedievalAvatar, getAvatarType } from "./MedievalAvatar";
import { Crown, Shield, Calendar, Sparkles, X, Mail, UserPlus } from "lucide-react";
import { RANKS } from "@/types";
import { supabase } from "@/integrations/supabase/client";
import { LoadingSpinner } from "./LoadingSpinner";
import { Link } from "react-router-dom";
import { useComrades } from "@/hooks/useComrades";
import { toast } from "sonner";

interface ProfileViewModalProps {
  userId: string | null;
  isOpen: boolean;
  onClose: () => void;
  isOwnProfile?: boolean;
  onSendMessage?: (userId: string) => void;
  currentUserId?: string;
}

interface ProfileData {
  username: string;
  bio: string | null;
  avatar_url: string | null;
  rank: string;
  xp: number;
  is_vip: boolean;
  created_at: string;
}

export function ProfileViewModal({ userId, isOpen, onClose, isOwnProfile = false, onSendMessage, currentUserId }: ProfileViewModalProps) {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isComrade, setIsComrade] = useState(false);
  const [hasPendingRequest, setHasPendingRequest] = useState(false);
  const [checkingComrade, setCheckingComrade] = useState(false);
  
  const { sendComradeRequest, areComrades } = useComrades(currentUserId);

  useEffect(() => {
    if (userId && isOpen) {
      loadProfile();
      if (!isOwnProfile && currentUserId) {
        checkComradeStatus();
      }
    }
  }, [userId, isOpen, currentUserId, isOwnProfile]);

  const checkComradeStatus = async () => {
    if (!userId || !currentUserId || isOwnProfile) {
      setIsComrade(false);
      setCheckingComrade(false);
      return;
    }
    
    setCheckingComrade(true);
    try {
      // Check if already comrades
      const comradeStatus = await areComrades(userId);
      setIsComrade(comradeStatus);
      
      // Check if there's a pending request
      if (!comradeStatus) {
        const { data, error } = await supabase
          .from('comrades')
          .select('status')
          .or(`and(user_id.eq.${currentUserId},comrade_id.eq.${userId}),and(user_id.eq.${userId},comrade_id.eq.${currentUserId})`)
          .single();
        
        if (!error && data) {
          setHasPendingRequest(data.status === 'pending');
        } else {
          setHasPendingRequest(false);
        }
      }
    } catch (error) {
      console.error('Error checking comrade status:', error);
      setIsComrade(false);
      setHasPendingRequest(false);
    } finally {
      setCheckingComrade(false);
    }
  };

  const handleAddComrade = async () => {
    if (!userId) return;
    try {
      await sendComradeRequest(userId);
      setHasPendingRequest(true);
      toast.success('Comrade request sent!');
    } catch (error) {
      console.error('Error sending comrade request:', error);
    }
  };

  const loadProfile = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username, bio, avatar_url, rank, xp, is_vip, created_at')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error loading profile:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !userId) return null;

  if (loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!profile) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Profile not found</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const rank = RANKS[profile.rank.toLowerCase() as keyof typeof RANKS] || RANKS.peasant;
  const joinDate = new Date(profile.created_at);
  const memberSince = joinDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden">
        {/* Header with background */}
        <div className="relative h-32 bg-gradient-to-br from-primary/20 via-accent/20 to-primary/10 border-b">
          <div className="absolute inset-0 bg-[url('/throne-room-bg.png')] opacity-10 bg-cover bg-center" />
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="absolute top-2 right-2 text-foreground hover:bg-background/20"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Profile Content */}
        <div className="px-6 pb-6 -mt-16 relative">
          {/* Avatar */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              {getAvatarType(profile.avatar_url) ? (
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-background shadow-xl ring-2 ring-primary/20">
                  <MedievalAvatar type={getAvatarType(profile.avatar_url)!} />
                </div>
              ) : (
                <Avatar className="w-32 h-32 border-4 border-background shadow-xl ring-2 ring-primary/20">
                  <AvatarImage src={profile.avatar_url || undefined} alt={profile.username} />
                  <AvatarFallback className="text-4xl font-display bg-gradient-to-br from-primary/30 to-accent/30">
                    {profile.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              )}
              {profile.is_vip && (
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground shadow-lg gap-1">
                    <Crown className="w-3 h-3" />
                    VIP
                  </Badge>
                </div>
              )}
            </div>
          </div>

          {/* Username and Rank */}
          <div className="text-center space-y-2 mb-6">
            <DialogTitle className="font-display text-2xl">{profile.username}</DialogTitle>
            <div className="flex items-center justify-center gap-2">
              <Badge className={`bg-${rank.color} text-sm`}>
                <Shield className="w-3 h-3 mr-1" />
                {rank.name}
              </Badge>
              <Badge variant="outline" className="text-sm">
                <Sparkles className="w-3 h-3 mr-1" />
                {profile.xp.toLocaleString()} XP
              </Badge>
            </div>
          </div>

          {/* Bio */}
          {profile.bio && (
            <>
              <Card className="mb-4">
                <CardContent className="pt-4">
                  <p className="text-sm text-muted-foreground italic">
                    "{profile.bio}"
                  </p>
                </CardContent>
              </Card>
            </>
          )}

          <Separator className="my-4" />

          {/* Stats */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Member Since
              </span>
              <span className="font-medium">{memberSince}</span>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Rank Level
              </span>
              <span className="font-medium">Level {rank.level}</span>
            </div>

            {profile.is_vip && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Crown className="w-4 h-4" />
                  Status
                </span>
                <span className="font-medium text-primary">VIP Member</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          {isOwnProfile ? (
            <>
              <Separator className="my-4" />
              <Link to="/profile">
                <Button className="w-full" onClick={onClose}>
                  Edit Profile
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Separator className="my-4" />
              <div className="space-y-2">
                {!isComrade && !hasPendingRequest && (
                  <Button 
                    className="w-full gap-2"
                    variant="outline"
                    onClick={handleAddComrade}
                    disabled={checkingComrade}
                  >
                    <UserPlus className="w-4 h-4" />
                    Add as Comrade
                  </Button>
                )}
                {hasPendingRequest && !isComrade && (
                  <Button 
                    className="w-full gap-2"
                    variant="outline"
                    disabled
                  >
                    <UserPlus className="w-4 h-4" />
                    Request Pending
                  </Button>
                )}
                <Button 
                  className="w-full gap-2" 
                  onClick={() => {
                    if (!isComrade) {
                      toast.error('You must be comrades to send messages');
                      return;
                    }
                    if (onSendMessage && userId) {
                      onSendMessage(userId);
                      onClose();
                    }
                  }}
                  disabled={!isComrade}
                >
                  <Mail className="w-4 h-4" />
                  {isComrade ? 'Send Private Message' : 'Add as Comrade to Message'}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
