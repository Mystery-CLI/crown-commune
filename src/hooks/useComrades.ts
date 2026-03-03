import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Comrade {
  comrade_id: string;
  comrade_username: string;
  comrade_avatar_url: string | null;
  comrade_rank: string;
  comrade_is_vip: boolean;
  status: string;
  is_online: boolean;
}

interface ComradeRequest {
  request_id: string;
  requester_id: string;
  requester_username: string;
  requester_avatar_url: string | null;
  requester_rank: string;
  requester_is_vip: boolean;
  created_at: string;
}

export const useComrades = (userId: string | undefined) => {
  const [comrades, setComrades] = useState<Comrade[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ComradeRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch comrades list
  const fetchComrades = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase.rpc('get_comrades', {
        user_id: userId
      });

      if (error) throw error;
      setComrades(data || []);
    } catch (error) {
      console.error('Error fetching comrades:', error);
      toast.error('Failed to load comrades');
    }
  }, [userId]);

  // Fetch pending requests
  const fetchPendingRequests = useCallback(async () => {
    if (!userId) return;

    try {
      const { data, error } = await supabase.rpc('get_pending_comrade_requests', {
        user_id: userId
      });

      if (error) throw error;
      setPendingRequests(data || []);
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Send comrade request
  const sendComradeRequest = async (comradeId: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('comrades')
        .insert({
          user_id: userId,
          comrade_id: comradeId,
          status: 'pending'
        });

      if (error) throw error;
      toast.success('Comrade request sent!');
      fetchComrades();
    } catch (error: any) {
      console.error('Error sending comrade request:', error);
      if (error.code === '23505') {
        toast.error('Request already sent');
      } else {
        toast.error('Failed to send comrade request');
      }
    }
  };

  // Accept comrade request
  const acceptComradeRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('comrades')
        .update({ status: 'accepted' })
        .eq('id', requestId);

      if (error) throw error;
      toast.success('Comrade request accepted!');
      fetchComrades();
      fetchPendingRequests();
    } catch (error) {
      console.error('Error accepting request:', error);
      toast.error('Failed to accept request');
    }
  };

  // Reject comrade request
  const rejectComradeRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('comrades')
        .delete()
        .eq('id', requestId);

      if (error) throw error;
      toast.success('Request rejected');
      fetchPendingRequests();
    } catch (error) {
      console.error('Error rejecting request:', error);
      toast.error('Failed to reject request');
    }
  };

  // Remove comrade
  const removeComrade = async (comradeId: string) => {
    if (!userId) return;

    try {
      const { error } = await supabase
        .from('comrades')
        .delete()
        .or(`and(user_id.eq.${userId},comrade_id.eq.${comradeId}),and(user_id.eq.${comradeId},comrade_id.eq.${userId})`);

      if (error) throw error;
      toast.success('Comrade removed');
      fetchComrades();
    } catch (error) {
      console.error('Error removing comrade:', error);
      toast.error('Failed to remove comrade');
    }
  };

  // Check if users are comrades
  const areComrades = async (otherUserId: string): Promise<boolean> => {
    if (!userId) return false;

    try {
      const { data, error } = await supabase.rpc('are_comrades', {
        user1_id: userId,
        user2_id: otherUserId
      });

      if (error) throw error;
      return data || false;
    } catch (error) {
      console.error('Error checking comrade status:', error);
      return false;
    }
  };

  // Initial load
  useEffect(() => {
    if (userId) {
      fetchComrades();
      fetchPendingRequests();
    }
  }, [userId, fetchComrades, fetchPendingRequests]);

  // Real-time subscription for comrade updates
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel('comrades_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comrades',
          filter: `user_id=eq.${userId}`
        },
        () => {
          fetchComrades();
          fetchPendingRequests();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comrades',
          filter: `comrade_id=eq.${userId}`
        },
        () => {
          fetchComrades();
          fetchPendingRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchComrades, fetchPendingRequests]);

  return {
    comrades,
    pendingRequests,
    loading,
    sendComradeRequest,
    acceptComradeRequest,
    rejectComradeRequest,
    removeComrade,
    areComrades,
    refreshComrades: fetchComrades
  };
};
