import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { RANKS } from "@/types";
import { toast } from "sonner";
import { usePresence } from "./usePresence";
import { useTypingIndicator } from "./useTypingIndicator";
import { useMessageReactions } from "./useMessageReactions";

interface Profile {
  id: string;
  user_id: string;
  username: string;
  rank: string;
  xp: number;
  is_vip: boolean;
  remaining_decrees: number;
  created_at: string;
  updated_at: string;
}

interface Channel {
  id: string;
  name: string;
  description: string;
  type: string;
  min_rank_level: number;
  created_at: string;
}

interface Message {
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

// Profile cache to avoid stale closures
const profileCache = new Map<string, { username: string; rank: string; is_vip: boolean; avatar_url?: string | null }>();

export const useRealChat = (userId: string | undefined) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeChannelId, setActiveChannelId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  
  // Use ref to avoid stale closures in real-time subscriptions
  const messagesRef = useRef<Message[]>([]);
  
  // Keep ref in sync with state
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  
  // Enhanced features
  const { presenceList, onlineUsers, setUserStatus } = usePresence(userId);
  const { typingUsers, startTyping, stopTyping } = useTypingIndicator(activeChannelId, userId);
  const messageIds = messages.map(m => m.id);
  const { reactions, toggleReaction } = useMessageReactions(messageIds, userId);

  // Fetch user profile with retry logic
  useEffect(() => {
    if (!userId) return;

    let retryCount = 0;
    const maxRetries = 3;
    const retryDelay = 1000; // 1 second

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error fetching profile:', error);
        }
        
        // If profile doesn't exist and we haven't exceeded retries, try again
        if (error.code === 'PGRST116' && retryCount < maxRetries) {
          retryCount++;
          if (import.meta.env.DEV) {
            console.log(`Profile not found, retrying (${retryCount}/${maxRetries})...`);
          }
          setTimeout(fetchProfile, retryDelay);
          return;
        }
        
        // If profile still doesn't exist after retries, try to create it
        if (error.code === 'PGRST116') {
          if (import.meta.env.DEV) {
            console.log('Profile not found after retries, attempting to create...');
          }
          await createProfile();
        } else {
          toast.error('Failed to load profile');
        }
      } else {
        setProfile(data);
      }
    };

    const createProfile = async () => {
      try {
        // Get user email from auth
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const username = user.user_metadata?.username || user.email?.split('@')[0] || 'User';
        
        const { data, error } = await supabase
          .from('profiles')
          .insert({
            user_id: userId,
            username,
            rank: 'peasant',
            xp: 0,
            is_vip: false,
            remaining_decrees: 3
          })
          .select()
          .single();

        if (error) {
          if (import.meta.env.DEV) {
            console.error('Error creating profile:', error);
          }
          toast.error('Failed to create profile. Please try logging out and back in.');
        } else {
          setProfile(data);
          toast.success('Welcome to the kingdom!');
        }
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('Error in createProfile:', err);
        }
      }
    };

    fetchProfile();
  }, [userId]);

  // Fetch channels
  useEffect(() => {
    const fetchChannels = async () => {
      const { data, error } = await supabase
        .from('channels')
        .select('*')
        .order('min_rank_level', { ascending: true });

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error fetching channels:', error);
        }
        // Only show error if it's not just an empty table
        if (error.code !== 'PGRST116' && error.code !== '42P01') {
          toast.error('Failed to load channels');
        } else if (error.code === '42P01') {
          toast.error('Database not set up. Please run the setup SQL script.');
        }
      } else {
        setChannels(data || []);
        if (data && data.length > 0) {
          setActiveChannelId(data[0].id);
        } else {
          // No channels exist yet
          if (import.meta.env.DEV) {
            console.warn('No channels found. Please run the database setup script.');
          }
        }
      }
      setLoading(false);
    };

    fetchChannels();
  }, []);

  // Fetch messages for active channel with optimizations
  useEffect(() => {
    if (!activeChannelId) return;

    const fetchMessages = async () => {
      // Fetch only recent messages (last 50) with joined profiles for better performance
      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select(`
          id,
          channel_id,
          user_id,
          content,
          is_decree,
          created_at,
          edited_at,
          is_deleted,
          reply_to_id
        `)
        .eq('channel_id', activeChannelId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(50);

      if (messagesError) {
        if (import.meta.env.DEV) {
          console.error('Error fetching messages:', messagesError);
        }
        // Don't show error toast if it's just an empty table
        if (messagesError.code !== 'PGRST116') {
          toast.error('Failed to load messages');
        }
        setMessages([]);
        return;
      }

      // If no messages, just set empty array
      if (!messagesData || messagesData.length === 0) {
        setMessages([]);
        return;
      }

      // Fetch profiles for all unique user IDs
      const userIds = [...new Set(messagesData.map(m => m.user_id))];
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, username, rank, is_vip, avatar_url')
        .in('user_id', userIds);

      // Create a map of user_id to profile
      const profilesMap = new Map();
      if (profilesData) {
        profilesData.forEach(profile => {
          profilesMap.set(profile.user_id, {
            username: profile.username,
            rank: profile.rank,
            is_vip: profile.is_vip,
            avatar_url: profile.avatar_url
          });
          // Also cache in global cache
          profileCache.set(profile.user_id, {
            username: profile.username,
            rank: profile.rank,
            is_vip: profile.is_vip,
            avatar_url: profile.avatar_url
          });
        });
      }

      // Reverse to show oldest first and attach profiles
      const messagesWithProfiles = messagesData.reverse().map(message => ({
        ...message,
        profiles: profilesMap.get(message.user_id) || {
          username: 'Unknown User',
          rank: 'peasant',
          is_vip: false,
          avatar_url: null
        }
      }));

      setMessages(messagesWithProfiles);
    };

    fetchMessages();

    // Subscribe to real-time updates with optimized profile handling
    const channel = supabase
      .channel(`messages_${activeChannelId}`)
      // Listen for new messages
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'messages',
          filter: `channel_id=eq.${activeChannelId}`
        }, 
        async (payload) => {
          // Use profile cache to avoid stale closure issues
          let profileData = profileCache.get(payload.new.user_id);
          
          if (!profileData) {
            // Fetch profile only if not in cache
            const { data } = await supabase
              .from('profiles')
              .select('user_id, username, rank, is_vip, avatar_url')
              .eq('user_id', payload.new.user_id)
              .single();

            if (data) {
              profileData = {
                username: data.username,
                rank: data.rank,
                is_vip: data.is_vip,
                avatar_url: data.avatar_url
              };
              profileCache.set(payload.new.user_id, profileData);
            }
          }

          const messageWithProfile: Message = {
            id: payload.new.id,
            channel_id: payload.new.channel_id,
            user_id: payload.new.user_id,
            content: payload.new.content,
            is_decree: payload.new.is_decree,
            created_at: payload.new.created_at,
            profiles: profileData
          };
          
          setMessages(prev => [...prev, messageWithProfile]);
        }
      )
      // Listen for message updates (edits)
      .on('postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${activeChannelId}`
        },
        (payload) => {
          setMessages(prev => prev.map(msg => 
            msg.id === payload.new.id
              ? {
                  ...msg,
                  content: payload.new.content,
                  edited_at: payload.new.edited_at,
                  is_deleted: payload.new.is_deleted
                }
              : msg
          ));
        }
      )
      // Listen for message deletes
      .on('postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${activeChannelId}`
        },
        (payload) => {
          setMessages(prev => prev.filter(msg => msg.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChannelId]);

  const editMessage = async (messageId: string, newContent: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('messages')
        .update({ 
          content: newContent,
          edited_at: new Date().toISOString()
        })
        .eq('id', messageId)
        .eq('user_id', userId); // Only allow editing own messages

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error editing message:', error);
        }
        toast.error('Failed to edit message');
      } else {
        toast.success('Message edited');
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error editing message:', error);
      }
      toast.error('Failed to edit message');
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('messages')
        .update({ is_deleted: true })
        .eq('id', messageId)
        .eq('user_id', userId); // Only allow deleting own messages

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error deleting message:', error);
        }
        toast.error('Failed to delete message');
      } else {
        toast.success('Message deleted');
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error deleting message:', error);
      }
      toast.error('Failed to delete message');
    }
  };

  const sendMessage = async (content: string, isDecree = false) => {
    if (!userId || !profile || !activeChannelId) return;

    // Check if user can send decree
    if (isDecree && (!profile.is_vip || profile.remaining_decrees <= 0)) {
      toast.error("You don't have any royal decrees remaining!");
      return;
    }

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          channel_id: activeChannelId,
          user_id: userId,
          content,
          is_decree: isDecree
        });

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error sending message:', error);
        }
        toast.error('Failed to send message');
        return;
      }

      // Update decree count if it was a decree
      if (isDecree) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ remaining_decrees: profile.remaining_decrees - 1 })
          .eq('user_id', userId);

        if (updateError) {
          if (import.meta.env.DEV) {
            console.error('Error updating decrees:', updateError);
          }
        } else {
          setProfile(prev => prev ? { ...prev, remaining_decrees: prev.remaining_decrees - 1 } : null);
          toast.success("Royal decree sent!");
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error sending message:', error);
      }
      toast.error('Failed to send message');
    }
  };

  const selectChannel = (channelId: string) => {
    const channel = channels.find(c => c.id === channelId);
    if (!channel || !profile) return;

    const userRankLevel = RANKS[profile.rank as keyof typeof RANKS]?.level || 0;
    if (userRankLevel >= channel.min_rank_level) {
      setActiveChannelId(channelId);
      setMessages([]); // Clear messages when switching channels
    } else {
      toast.error("You need a higher rank to access this channel!");
    }
  };

  const accessibleChannels = channels.filter(channel => {
    if (!profile) return false;
    const userRankLevel = RANKS[profile.rank as keyof typeof RANKS]?.level || 0;
    return userRankLevel >= channel.min_rank_level;
  });

  const activeChannel = channels.find(c => c.id === activeChannelId);

  return {
    profile,
    channels: accessibleChannels,
    messages,
    activeChannel,
    activeChannelId,
    loading,
    sendMessage,
    selectChannel,
    editMessage,
    deleteMessage,
    // Enhanced features
    presenceList,
    onlineUsers,
    setUserStatus,
    typingUsers,
    startTyping,
    stopTyping,
    reactions,
    toggleReaction
  };
};