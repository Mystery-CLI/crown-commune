import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Reaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
  created_at: string;
}

interface ReactionSummary {
  emoji: string;
  count: number;
  users: string[];
  hasUserReacted: boolean;
}

export const useMessageReactions = (messageIds: string[], userId: string | undefined) => {
  const [reactions, setReactions] = useState<Record<string, ReactionSummary[]>>({});
  const messageIdsRef = useRef<string[]>([]);

  // Keep ref in sync
  useEffect(() => {
    messageIdsRef.current = messageIds;
  }, [messageIds]);

  useEffect(() => {
    if (messageIds.length === 0) return;

    const fetchReactions = async () => {
      const { data, error } = await supabase
        .from('message_reactions')
        .select('*')
        .in('message_id', messageIds);

      if (error) {
        if (import.meta.env.DEV) {
          console.error('Error fetching reactions:', error);
        }
        return;
      }

      // Group reactions by message and emoji
      const groupedReactions: Record<string, ReactionSummary[]> = {};
      
      messageIds.forEach(messageId => {
        const messageReactions = data?.filter(r => r.message_id === messageId) || [];
        const emojiGroups: Record<string, Reaction[]> = {};

        messageReactions.forEach(reaction => {
          if (!emojiGroups[reaction.emoji]) {
            emojiGroups[reaction.emoji] = [];
          }
          emojiGroups[reaction.emoji].push(reaction);
        });

        groupedReactions[messageId] = Object.entries(emojiGroups).map(([emoji, reactions]) => ({
          emoji,
          count: reactions.length,
          users: reactions.map(r => r.user_id),
          hasUserReacted: reactions.some(r => r.user_id === userId)
        }));
      });

      setReactions(groupedReactions);
    };

    fetchReactions();

    // Subscribe to real-time updates with optimized handling
    const channel = supabase
      .channel('message_reactions')
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'message_reactions'
        }, 
        (payload) => {
          const newReaction = payload.new as Reaction;
          // Only process if it's for a message we're tracking
          if (!messageIdsRef.current.includes(newReaction.message_id)) return;

          setReactions(prev => {
            const messageReactions = prev[newReaction.message_id] || [];
            const emojiReaction = messageReactions.find(r => r.emoji === newReaction.emoji);

            if (emojiReaction) {
              // Update existing emoji reaction
              return {
                ...prev,
                [newReaction.message_id]: messageReactions.map(r =>
                  r.emoji === newReaction.emoji
                    ? {
                        ...r,
                        count: r.count + 1,
                        users: [...r.users, newReaction.user_id],
                        hasUserReacted: r.hasUserReacted || newReaction.user_id === userId
                      }
                    : r
                )
              };
            } else {
              // Add new emoji reaction
              return {
                ...prev,
                [newReaction.message_id]: [
                  ...messageReactions,
                  {
                    emoji: newReaction.emoji,
                    count: 1,
                    users: [newReaction.user_id],
                    hasUserReacted: newReaction.user_id === userId
                  }
                ]
              };
            }
          });
        }
      )
      .on('postgres_changes', 
        { 
          event: 'DELETE', 
          schema: 'public', 
          table: 'message_reactions'
        }, 
        (payload) => {
          const deletedReaction = payload.old as Reaction;
          // Only process if it's for a message we're tracking
          if (!messageIdsRef.current.includes(deletedReaction.message_id)) return;

          setReactions(prev => {
            const messageReactions = prev[deletedReaction.message_id] || [];
            
            return {
              ...prev,
              [deletedReaction.message_id]: messageReactions
                .map(r =>
                  r.emoji === deletedReaction.emoji
                    ? {
                        ...r,
                        count: r.count - 1,
                        users: r.users.filter(u => u !== deletedReaction.user_id),
                        hasUserReacted: r.hasUserReacted && deletedReaction.user_id !== userId
                      }
                    : r
                )
                .filter(r => r.count > 0) // Remove reactions with 0 count
            };
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [messageIds.join(','), userId]);

  const addReaction = async (messageId: string, emoji: string) => {
    if (!userId) {
      toast.error('You must be logged in to react to messages');
      return;
    }

    try {
      const { error } = await supabase
        .from('message_reactions')
        .insert({
          message_id: messageId,
          user_id: userId,
          emoji
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast.error('You have already reacted with this emoji');
        } else {
          throw error;
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error adding reaction:', error);
      }
      toast.error('Failed to add reaction');
    }
  };

  const removeReaction = async (messageId: string, emoji: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('message_reactions')
        .delete()
        .eq('message_id', messageId)
        .eq('user_id', userId)
        .eq('emoji', emoji);

      if (error) {
        throw error;
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error removing reaction:', error);
      }
      toast.error('Failed to remove reaction');
    }
  };

  const toggleReaction = async (messageId: string, emoji: string) => {
    const messageReactions = reactions[messageId] || [];
    const emojiReaction = messageReactions.find(r => r.emoji === emoji);
    
    if (emojiReaction?.hasUserReacted) {
      await removeReaction(messageId, emoji);
    } else {
      await addReaction(messageId, emoji);
    }
  };

  return {
    reactions,
    addReaction,
    removeReaction,
    toggleReaction
  };
};