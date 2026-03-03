import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Settings, Volume2, Bell, Eye, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import { useSettings, SettingsState } from "@/hooks/useSettings";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings: globalSettings, saveSettings } = useSettings();
  const [localSettings, setLocalSettings] = useState<SettingsState>(globalSettings);
  const [hasChanges, setHasChanges] = useState(false);

  // Sync local settings with global settings when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocalSettings(globalSettings);
      setHasChanges(false);
    }
  }, [isOpen, globalSettings]);

  const handleSettingChange = (key: keyof SettingsState) => {
    setLocalSettings(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    try {
      saveSettings(localSettings);
      toast.success("Settings saved successfully!");
      setHasChanges(false);
      onClose();
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error('Error saving settings:', error);
      }
      toast.error("Failed to save settings");
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      // Reset to global settings
      setLocalSettings(globalSettings);
      setHasChanges(false);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleCancel}>
      <DialogContent className="w-[95vw] max-w-md max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 sm:px-6 pt-4 sm:pt-6 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Settings className="w-4 h-4 sm:w-5 sm:h-5 text-primary flex-shrink-0" />
            Kingdom Settings
          </DialogTitle>
          <DialogDescription className="sr-only">
            Customize your kingdom experience with audio, notifications, and display settings
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          <div className="space-y-4 sm:space-y-6">
            {/* Audio Settings */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                <Volume2 className="w-4 h-4 flex-shrink-0" />
                Audio
              </h3>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="sound-enabled" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Message sounds
                </Label>
                <Switch
                  id="sound-enabled"
                  checked={localSettings.soundEnabled}
                  onCheckedChange={() => handleSettingChange('soundEnabled')}
                  className="flex-shrink-0"
                />
              </div>
            </div>

            <Separator />

            {/* Notification Settings */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                <Bell className="w-4 h-4 flex-shrink-0" />
                Notifications
              </h3>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="notifications" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Push notifications
                </Label>
                <Switch
                  id="notifications"
                  checked={localSettings.notifications}
                  onCheckedChange={() => handleSettingChange('notifications')}
                  className="flex-shrink-0"
                />
              </div>
            </div>

            <Separator />

            {/* Privacy Settings */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                <Eye className="w-4 h-4 flex-shrink-0" />
                Privacy
              </h3>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="online-status" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Show online status
                </Label>
                <Switch
                  id="online-status"
                  checked={localSettings.showOnlineStatus}
                  onCheckedChange={() => handleSettingChange('showOnlineStatus')}
                  className="flex-shrink-0"
                />
              </div>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="typing-indicators" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Show typing indicators
                </Label>
                <Switch
                  id="typing-indicators"
                  checked={localSettings.showTypingIndicators}
                  onCheckedChange={() => handleSettingChange('showTypingIndicators')}
                  className="flex-shrink-0"
                />
              </div>
            </div>

            <Separator />

            {/* Appearance Settings */}
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2 text-sm sm:text-base">
                {localSettings.darkMode ? <Moon className="w-4 h-4 flex-shrink-0" /> : <Sun className="w-4 h-4 flex-shrink-0" />}
                Appearance
              </h3>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="dark-mode" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Dark theme
                </Label>
                <Switch
                  id="dark-mode"
                  checked={localSettings.darkMode}
                  onCheckedChange={() => handleSettingChange('darkMode')}
                  className="flex-shrink-0"
                />
              </div>
              <div className="flex items-center justify-between gap-4 py-2">
                <Label 
                  htmlFor="auto-join" 
                  className="cursor-pointer text-sm sm:text-base flex-1"
                >
                  Auto-join accessible channels
                </Label>
                <Switch
                  id="auto-join"
                  checked={localSettings.autoJoinChannels}
                  onCheckedChange={() => handleSettingChange('autoJoinChannels')}
                  className="flex-shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col-reverse sm:flex-row gap-2 justify-end px-4 sm:px-6 py-4 border-t bg-background">
          <Button 
            variant="outline" 
            onClick={handleCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            disabled={!hasChanges}
            className="w-full sm:w-auto"
          >
            {hasChanges ? 'Save Changes' : 'Saved'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}