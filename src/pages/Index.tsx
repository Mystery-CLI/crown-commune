import { Sidebar } from "@/components/Sidebar";
import { ChatRoom } from "@/components/ChatRoom";
import { HelpSupportCenter } from "@/components/HelpSupportCenter";
import { TradingPost } from "@/components/TradingPost";
import { QuestBoard } from "@/components/QuestBoard";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useAuth } from "@/hooks/useAuth";
import { useRealChat } from "@/hooks/useRealChat";
import { Navigate } from "react-router-dom";
import { profileToUser, channelToChatChannel, messageToComponentMessage } from "@/utils/dataAdapters";
import throneRoomBg from "@/assets/throne-room-bg.png";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  const {
    profile,
    channels,
    messages,
    activeChannel,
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
  } = useRealChat(user?.id);

  // Set a timeout for loading state
  useEffect(() => {
    if (loading || authLoading) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true);
      }, 10000); // 10 seconds timeout

      return () => clearTimeout(timer);
    } else {
      setLoadingTimeout(false);
    }
  }, [loading, authLoading]);

  // Redirect to auth if not logged in
  if (!authLoading && !user) {
    return <Navigate to="/auth" replace />;
  }

  // Show loading state
  if (authLoading || loading || !profile || !activeChannel) {
    return (
      <div 
        className="min-h-screen bg-background flex items-center justify-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url(${throneRoomBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <LoadingSpinner />
          {loadingTimeout && (
            <div className="text-center space-y-4 mt-8">
              <p className="text-muted-foreground">
                Taking longer than expected...
              </p>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  This might be because:
                </p>
                <ul className="text-sm text-muted-foreground list-disc list-inside">
                  <li>Your profile is being created</li>
                  <li>Database is initializing</li>
                  <li>Network is slow</li>
                </ul>
              </div>
              <Button onClick={() => window.location.reload()} variant="outline">
                Refresh Page
              </Button>
              <Button onClick={signOut} variant="ghost" className="ml-2">
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Convert database types to component types
  const currentUser = profileToUser(profile);
  
  // Calculate total online users
  // Check if current user is already in the onlineUsers Set
  const isCurrentUserInSet = onlineUsers.has(currentUser.id);
  const totalOnlineUsers = isCurrentUserInSet 
    ? onlineUsers.size  // Current user already counted
    : onlineUsers.size + 1;  // Add current user
  
  // Debug logging
  if (import.meta.env.DEV) {
    console.log('👥 Online Users Debug:');
    console.log('  Current User ID:', currentUser.id);
    console.log('  Online Users Set:', Array.from(onlineUsers));
    console.log('  Is current user in set?', isCurrentUserInSet);
    console.log('  Online Users Set size:', onlineUsers.size);
    console.log('  Total count:', totalOnlineUsers);
  }
  
  const adaptedChannels = channels.map(ch => channelToChatChannel(ch, totalOnlineUsers));
  const adaptedActiveChannel = channelToChatChannel(activeChannel, totalOnlineUsers);
  const adaptedMessages = messages.map(messageToComponentMessage);

  // Get current channel and determine room type based on raw database type
  const currentChannel = adaptedChannels.find(c => c.id === activeChannel.id);
  const dbChannelType = activeChannel.type; // Use database type directly
  
  // Render appropriate component based on room type
  const renderMainContent = () => {
    // Check by channel name first for specific functionality
    if (currentChannel?.name === 'Help & Support') {
      return <HelpSupportCenter />;
    }
    if (currentChannel?.name === 'Trading Post') {
      return <TradingPost />;
    }
    if (currentChannel?.name === 'Quest Board') {
      return <QuestBoard />;
    }
    
    // Default to chat room for all other channels
    return (
      <ChatRoom
        channel={adaptedActiveChannel}
        currentUser={currentUser}
        messages={adaptedMessages}
        onSendMessage={sendMessage}
        typingUsers={typingUsers}
        onStartTyping={startTyping}
        onStopTyping={stopTyping}
        reactions={reactions}
        onlineUsers={onlineUsers}
        onEditMessage={editMessage}
        onDeleteMessage={deleteMessage}
        onToggleReaction={toggleReaction}
        onSendPrivateMessage={(userId) => {
          // This will be handled by the Sidebar's PrivateMessagesModal
          console.log('Send private message to:', userId);
        }}
      />
    );
  };

  return (
    <div 
      className="min-h-screen bg-background flex"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url(${throneRoomBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <Sidebar
        currentUser={currentUser}
        channels={adaptedChannels}
        activeChannelId={activeChannel.id}
        onChannelSelect={selectChannel}
        onLogout={signOut}
      />
      
      {/* Main Content - Dynamic based on room type */}
      <div className="flex-1 flex flex-col">
        {renderMainContent()}
      </div>
    </div>
  );
};

export default Index;
