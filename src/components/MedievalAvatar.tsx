// Medieval-themed avatar component using DiceBear API
// Using serious, professional avatar styles that represent rank hierarchy
export const MedievalAvatar = ({ type, className = "" }: { type: string; className?: string }) => {
  
  const getAvatarUrl = (avatarType: string): string => {
    const seed = avatarType;
    
    // Using serious, professional DiceBear styles
    // Replaced childish styles with more mature alternatives
    
    if (avatarType.startsWith('peasant')) {
      // Peasants: Simple, humble appearance with neutral style
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=78716c,57534e&radius=50`;
    } 
    else if (avatarType.startsWith('citizen')) {
      // Citizens: Professional appearance - using personas instead of notionists
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=475569,334155&radius=50`;
    } 
    else if (avatarType.startsWith('knight')) {
      // Knights: Strong, armored appearance
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=71717a,52525b&radius=50&beard=true`;
    } 
    else if (avatarType.startsWith('warrior')) {
      // Warriors: Battle-hardened, fierce
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=b91c1c,991b1b&radius=50&beard=true`;
    } 
    else if (avatarType.startsWith('paladin')) {
      // Paladins: Noble, righteous appearance - using personas for consistency
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=ca8a04,a16207&radius=50&beard=true`;
    } 
    else if (avatarType.startsWith('wizard')) {
      // Wizards: Wise, mystical appearance - using personas for maturity
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=4338ca,3730a3&radius=50&beard=true`;
    } 
    else if (avatarType.startsWith('mage')) {
      // Mages: Arcane, powerful appearance
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=6d28d9,5b21b6&radius=50`;
    } 
    else if (avatarType.startsWith('archer')) {
      // Archers: Sharp, focused appearance
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=15803d,166534&radius=50`;
    } 
    else if (avatarType.startsWith('rogue')) {
      // Rogues: Mysterious, shadowy appearance
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=1f2937,111827&radius=50`;
    } 
    else if (avatarType.startsWith('cleric')) {
      // Clerics: Holy, serene appearance - using personas for consistency
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=0e7490,155e75&radius=50`;
    } 
    else if (avatarType.startsWith('bard')) {
      // Bards: Charismatic, expressive appearance - using personas
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=be185d,9f1239&radius=50`;
    } 
    else if (avatarType.startsWith('druid')) {
      // Druids: Natural, earthy appearance
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=4d7c0f,3f6212&radius=50&beard=true`;
    } 
    else if (avatarType.startsWith('monk')) {
      // Monks: Disciplined, calm appearance - using personas
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=92400e,78350f&radius=50`;
    } 
    else if (avatarType.startsWith('king')) {
      // Kings: Regal, commanding presence with beard for authority
      return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=ca8a04,7c3aed&radius=50&beard=true`;
    }
    
    // Default fallback
    return `https://api.dicebear.com/7.x/personas/svg?seed=${seed}&backgroundColor=78716c&radius=50`;
  };

  return (
    <img 
      src={getAvatarUrl(type)} 
      alt={`${type} avatar`}
      className={`w-full h-full object-cover ${className}`}
    />
  );
};

// Helper function to get avatar type from URL
export const getAvatarType = (url: string | null | undefined): string | null => {
  if (!url) return null;
  if (url.startsWith('avatar:')) {
    return url.replace('avatar:', '');
  }
  return null;
};
