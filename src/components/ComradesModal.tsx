import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingSpinner } from "./LoadingSpinner";
import { MedievalAvatar, getAvatarType } from "./MedievalAvatar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Check, X, Mail, UserMinus } from "lucide-react";
import { useComrades } from "@/hooks/useComrades";
import { cn } from "@/lib/utils";

interface ComradesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  onSendMessage: (userId: string) => void;
}

export function ComradesModal({ 
  isOpen, 
  onClose, 
  userId,
  onSendMessage 
}: ComradesModalProps) {
  const {
    comrades,
    pendingRequests,
    loading,
    acceptComradeRequest,
    rejectComradeRequest,
    removeComrade
  } = useComrades(userId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[600px] p-0 flex flex-col overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            My Comrades
            {pendingRequests.length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {pendingRequests.length} pending
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Manage your comrades and pending requests
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6 space-y-6">
              {/* Pending Requests */}
              {pendingRequests.length > 0 && (
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-3">
                    Pending Requests ({pendingRequests.length})
                  </h3>
                  <div className="space-y-2">
                    {pendingRequests.map((request) => (
                      <div
                        key={request.request_id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                      >
                        {getAvatarType(request.requester_avatar_url) ? (
                          <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                            <MedievalAvatar type={getAvatarType(request.requester_avatar_url)!} />
                          </div>
                        ) : (
                          <Avatar className="w-12 h-12 flex-shrink-0">
                            <AvatarImage src={request.requester_avatar_url || undefined} />
                            <AvatarFallback>
                              {request.requester_username.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {request.requester_username}
                          </div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {request.requester_rank}
                            {request.requester_is_vip && " • VIP"}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => acceptComradeRequest(request.request_id)}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => rejectComradeRequest(request.request_id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-4" />
                </div>
              )}

              {/* Comrades List */}
              <div>
                <h3 className="font-semibold text-sm text-muted-foreground mb-3">
                  Comrades ({comrades.length})
                </h3>
                
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <LoadingSpinner />
                  </div>
                ) : comrades.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No comrades yet</p>
                    <p className="text-sm mt-2">
                      View other users' profiles and send comrade requests!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {comrades.map((comrade) => (
                      <div
                        key={comrade.comrade_id}
                        className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                      >
                        <div className="relative">
                          {getAvatarType(comrade.comrade_avatar_url) ? (
                            <div className="w-12 h-12 rounded-full overflow-hidden">
                              <MedievalAvatar type={getAvatarType(comrade.comrade_avatar_url)!} />
                            </div>
                          ) : (
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={comrade.comrade_avatar_url || undefined} />
                              <AvatarFallback>
                                {comrade.comrade_username.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                          )}
                          {comrade.is_online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            {comrade.comrade_username}
                          </div>
                          <div className="text-sm text-muted-foreground capitalize">
                            {comrade.comrade_rank}
                            {comrade.comrade_is_vip && " • VIP"}
                            {comrade.is_online && " • Online"}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => {
                              onSendMessage(comrade.comrade_id);
                              onClose();
                            }}
                          >
                            <Mail className="w-4 h-4 mr-1" />
                            Message
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeComrade(comrade.comrade_id)}
                          >
                            <UserMinus className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
