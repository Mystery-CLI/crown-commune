import { User, ChatChannel, Message as ComponentMessage } from "@/types";
import { RANKS } from "@/types";

// Database types
interface DbProfile {
  id: string;
  user_id: string;
  username: string;
  rank: string;
  xp: number;
  is_vip: boolean;
  remaining_decrees: number;
  created_at: string;
  updated_at: string;
  avatar_url?: string | null;
}

interface DbChannel {
  id: string;
  name: string;
  description: string;
  type: string;
  min_rank_level: number;
  created_at: string;
}

interface DbMessage {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  is_decree: boolean;
  created_at: string;
  edited_at?: string;
  is_deleted?: boolean;
  reply_to_id?: string;
  profiles?: {
    username: string;
    rank: string;
    is_vip: boolean;
    avatar_url?: string | null;
  };
}

export const profileToUser = (profile: DbProfile): User => {
  const rank = RANKS[profile.rank.toLowerCase() as keyof typeof RANKS] || RANKS.peasant;
  
  return {
    id: profile.user_id,
    username: profile.username,
    avatar: profile.avatar_url || undefined,
    rank,
    xp: profile.xp,
    isVip: profile.is_vip,
    decreeCount: profile.remaining_decrees,
    maxDecrees: 3,
    joinedAt: new Date(profile.created_at)
  };
};

export const channelToChatChannel = (channel: DbChannel, onlineUserCount?: number): ChatChannel => {
  const getChannelType = (dbType: string, minRankLevel: number): 'public' | 'vip' | 'exclusive' => {
    // Check for exclusive royal channels first
    if (minRankLevel >= 7 || dbType === 'exclusive') return 'exclusive';
    
    // VIP channels for Earl+ ranks
    if (minRankLevel >= 5 || dbType === 'vip') return 'vip';
    
    // All other channels are public access
    return 'public';
  };

  return {
    id: channel.id,
    name: channel.name,
    description: channel.description || "",
    type: getChannelType(channel.type, channel.min_rank_level),
    minRankLevel: channel.min_rank_level,
    memberCount: onlineUserCount || 0 // Use provided online user count or default to 0
  };
};

export const messageToComponentMessage = (message: DbMessage): ComponentMessage => {
  // Type-safe profile extraction
  const profileData = message.profiles as { username: string; rank: string; is_vip: boolean; avatar_url?: string | null } | undefined;
  const rank = profileData?.rank ? 
    RANKS[profileData.rank.toLowerCase() as keyof typeof RANKS] || RANKS.peasant : 
    RANKS.peasant;

  return {
    id: message.id,
    authorId: message.user_id,
    author: {
      id: message.user_id,
      username: profileData?.username || "Unknown User",
      avatar: profileData?.avatar_url || null,
      rank,
      xp: 0, // Not available in message query
      isVip: profileData?.is_vip || false,
      decreeCount: 3, // Not available in message query
      maxDecrees: 3,
      joinedAt: new Date()
    },
    content: message.content,
    timestamp: new Date(message.created_at),
    channelId: message.channel_id,
    isDecree: message.is_decree,
    isPinned: false, // Not implemented yet
    isDeleted: message.is_deleted || false,
    editedAt: message.edited_at ? new Date(message.edited_at) : undefined,
    replyToId: message.reply_to_id || undefined
  };
};