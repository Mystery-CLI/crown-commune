import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "./LoadingSpinner";
import { MedievalAvatar, getAvatarType } from "./MedievalAvatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, ArrowLeft, Mail } from "lucide-react";
import { usePrivateMessages } from "@/hooks/usePrivateMessages";
import { cn } from "@/lib/utils";

interface PrivateMessagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  initialPartnerId?: string;
}

export function PrivateMessagesModal({ 
  isOpen, 
  onClose, 
  userId,
  initialPartnerId 
}: PrivateMessagesModalProps) {
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    totalUnreadCount,
    startConversation,
    sendMessage,
    setActiveConversation
  } = usePrivateMessages(userId);

  // Start conversation with initial partner if provided
  useEffect(() => {
    if (initialPartnerId && isOpen) {
      startConversation(initialPartnerId);
    }
  }, [initialPartnerId, isOpen]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!activeConversation || !messageInput.trim() || sending) return;

    await sendMessage(activeConversation, messageInput);
    setMessageInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const activePartner = conversations.find(c => c.partner_id === activeConversation);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[600px] p-0 flex flex-col overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            Private Messages
            {totalUnreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {totalUnreadCount}
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Send and receive private messages with your comrades
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex overflow-hidden">
          {/* Conversations List */}
          <div className={cn(
            "w-80 border-r flex flex-col",
            activeConversation && "hidden md:flex"
          )}>
            <div className="p-4 border-b">
              <h3 className="font-semibold text-sm text-muted-foreground">
                Conversations
              </h3>
            </div>
            
            <ScrollArea className="flex-1">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No conversations yet. Start chatting with other kingdom members!
                </div>
              ) : (
                <div className="space-y-1 p-2">
                  {conversations.map((conv) => (
                    <button
                      key={conv.partner_id}
                      onClick={() => startConversation(conv.partner_id)}
                      className={cn(
                        "w-full p-3 rounded-lg text-left transition-colors hover:bg-accent",
                        activeConversation === conv.partner_id && "bg-accent"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        {getAvatarType(conv.partner_avatar_url) ? (
                          <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                            <MedievalAvatar type={getAvatarType(conv.partner_avatar_url)!} />
                          </div>
                        ) : (
                          <Avatar className="w-10 h-10 flex-shrink-0">
                            <AvatarImage src={conv.partner_avatar_url || undefined} />
                            <AvatarFallback>
                              {conv.partner_username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium truncate">
                              {conv.partner_username}
                            </span>
                            {conv.unread_count > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                {conv.unread_count}
                              </Badge>
                            )}
                          </div>
                          {conv.last_message_content && (
                            <p className="text-sm text-muted-foreground truncate">
                              {conv.last_message_content}
                            </p>
                          )}
                          {conv.last_message_time && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(conv.last_message_time).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>

          {/* Messages Area */}
          <div className="flex-1 flex flex-col">
            {activeConversation && activePartner ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b flex items-center gap-3">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setActiveConversation(null)}
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  
                  {getAvatarType(activePartner.partner_avatar_url) ? (
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <MedievalAvatar type={getAvatarType(activePartner.partner_avatar_url)!} />
                    </div>
                  ) : (
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={activePartner.partner_avatar_url || undefined} />
                      <AvatarFallback>
                        {activePartner.partner_username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div>
                    <h3 className="font-semibold">{activePartner.partner_username}</h3>
                    <p className="text-xs text-muted-foreground capitalize">
                      {activePartner.partner_rank}
                      {activePartner.partner_is_vip && " • VIP"}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.map((message) => {
                      const isOwn = message.sender_id === userId;
                      return (
                        <div
                          key={message.id}
                          className={cn(
                            "flex gap-3",
                            isOwn && "flex-row-reverse"
                          )}
                        >
                          <div
                            className={cn(
                              "max-w-[70%] rounded-lg p-3",
                              isOwn
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            )}
                          >
                            <p className="text-sm">{message.content}</p>
                            <p className={cn(
                              "text-xs mt-1",
                              isOwn ? "text-primary-foreground/70" : "text-muted-foreground"
                            )}>
                              {new Date(message.created_at).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Message Input */}
                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      disabled={sending}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!messageInput.trim() || sending}
                      size="icon"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select a conversation to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
