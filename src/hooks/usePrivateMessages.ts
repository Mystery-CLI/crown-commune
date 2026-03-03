import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ConversationPartner {
  partner_id: string;
  partner_username: string;
  partner_avatar_url: string | null;
  partner_rank: string;
  partner_is_vip: boolean;
  last_message_content: string | null;
  last_message_time: string | null;
  unread_count: number;
}

interface PrivateMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export const usePrivateMessages = (userId: string | undefined) => {
  const [conversations, setConversations] = useState<ConversationPartner[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<PrivateMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Fetch conversation list
  const fetchConversations = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase.rpc('get_conversation_partners', {
        user_id: userId
      });

      if (error) throw error;
      setConversations(data || []);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error fetching conversations:', error);
      }
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Fetch messages for a specific conversation
  const fetchMessages = useCallback(async (partnerId: string) => {
    if (!userId) return;

    try {
      const { data, error } = await supabase
        .from('private_messages')
        .select('*')
        .or(`and(sender_id.eq.${userId},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${userId})`)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setMessages(data || []);

      // Mark messages as read
      await markAsRead(partnerId);
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error fetching messages:', error);
      }
      toast.error('Failed to load messages');
    }
  }, [userId]);

  // Mark messages as read
  const markAsRead = async (senderId: string) => {
    if (!userId) return;

    try {
      await supabase.rpc('mark_messages_as_read', {
        p_sender_id: senderId,
        p_receiver_id: userId
      });

      // Refresh conversations to update unread count
      fetchConversations();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error marking messages as read:', error);
      }
    }
  };

  // Send a message
  const sendMessage = async (receiverId: string, content: string) => {
    if (!userId || !content.trim()) return;

    setSending(true);
    try {
      const { error } = await supabase
        .from('private_messages')
        .insert({
          sender_id: userId,
          receiver_id: receiverId,
          content: content.trim()
        });

      if (error) throw error;
      
      // Message will be added via real-time subscription
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error sending message:', error);
      }
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  // Start a new conversation
  const startConversation = async (partnerId: string) => {
    setActiveConversation(partnerId);
    await fetchMessages(partnerId);
  };

  // Get total unread count
  const totalUnreadCount = conversations.reduce((sum, conv) => sum + conv.unread_count, 0);

  // Initial load
  useEffect(() => {
    if (userId) {
      fetchConversations();
    }
  }, [userId, fetchConversations]);

  // Real-time subscription for new messages
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('private_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'private_messages',
          filter: `receiver_id=eq.${userId}`
        },
        (payload) => {
          // Refresh conversations list
          fetchConversations();

          // If this message is for the active conversation, add it to messages
          if (activeConversation === payload.new.sender_id) {
            setMessages(prev => [...prev, payload.new as PrivateMessage]);
            markAsRead(payload.new.sender_id);
          } else {
            // Show notification for new message
            toast.info('New private message received');
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'private_messages',
          filter: `sender_id=eq.${userId}`
        },
        (payload) => {
          // Refresh conversations list
          fetchConversations();

          // If this is our sent message for the active conversation, add it
          if (activeConversation === payload.new.receiver_id) {
            setMessages(prev => [...prev, payload.new as PrivateMessage]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, activeConversation, fetchConversations]);

  // Refresh messages when active conversation changes
  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    } else {
      setMessages([]);
    }
  }, [activeConversation, fetchMessages]);

  return {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    totalUnreadCount,
    startConversation,
    sendMessage,
    setActiveConversation,
    refreshConversations: fetchConversations
  };
};
