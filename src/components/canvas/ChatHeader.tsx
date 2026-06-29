import { useMemo, useRef, useCallback } from 'react';
import { useEditorStore, useGroupInfo, useLayout, useColorSettings } from '@/store/editorStore';
import { Camera } from 'lucide-react';

// Helper to determine if a color is dark (for text contrast)
function isDarkHeader(color: string): boolean {
  // Parse HSL format like 'hsl(220, 15%, 22%)'
  const hslMatch = color.match(/hsl\((\d+),\s*([\d.]+)%,\s*([\d.]+)%\)/);
  if (hslMatch) {
    const lightness = parseFloat(hslMatch[3]);
    return lightness < 50; // Dark if lightness < 50%
  }

  // Parse hex format like '#1e1e1e'
  if (color.startsWith('#')) {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness < 128;
  }

  return false; // Default to light
}

interface ChatHeaderProps {
  scale?: number;
}

export function ChatHeader({ scale = 1 }: ChatHeaderProps) {
  const groupInfo = useGroupInfo();
  const layout = useLayout();
  const colors = useColorSettings();
  const setGroupPhoto = useEditorStore((s) => s.setGroupPhoto);
  const characters = useEditorStore((s) => s.characters);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const scaledHeight = layout.headerHeight * scale;
  const scaledPadding = 16 * scale;
  const scaledAvatarSize = layout.headerAvatarSize * scale;
  const scaledFontSize = layout.headerTitleFontSize * scale;
  const scaledSubFontSize = layout.headerSubtitleFontSize * scale;

  // Truncate group name like Instagram
  const displayName = useMemo(() => {
    const maxLength = 24;
    if (groupInfo.name.length > maxLength) {
      return groupInfo.name.slice(0, maxLength) + '…';
    }
    return groupInfo.name;
  }, [groupInfo.name]);

  // Member count
  const memberText = useMemo(() => {
    const count = characters.length;
    return `${count} member${count !== 1 ? 's' : ''}`;
  }, [characters.length]);

  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setGroupPhoto(result);
      };
      reader.readAsDataURL(file);
    }
  }, [setGroupPhoto]);

  return (
    <div
      className="flex items-center gap-3 flex-shrink-0"
      style={{
        height: scaledHeight,
        padding: `0 ${scaledPadding}px`,
        backgroundColor: colors.headerColor,
        borderBottom: `1px solid hsl(var(--border) / 0.3)`,
      }}
    >
      {/* Group Avatar */}
      <div
        className="relative rounded-full overflow-hidden flex-shrink-0 cursor-pointer group"
        style={{ width: scaledAvatarSize, height: scaledAvatarSize }}
        onClick={() => fileInputRef.current?.click()}
      >
        {groupInfo.photo ? (
          <img
            src={groupInfo.photo}
            alt={groupInfo.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              backgroundColor: colors.rightBubbleColor,
              fontSize: scaledAvatarSize * 0.4,
              color: colors.rightTextColor,
            }}
          >
            {groupInfo.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Camera style={{ width: scaledAvatarSize * 0.4, height: scaledAvatarSize * 0.4, color: 'white' }} />
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoUpload}
        />
      </div>

      {/* Group Info */}
      <div className="flex-1 min-w-0">
        <div
          className="font-semibold truncate"
          style={{
            fontSize: scaledFontSize,
            color: isDarkHeader(colors.headerColor) ? '#ffffff' : '#000000',
            lineHeight: 1.2,
          }}
        >
          {displayName}
        </div>
        <div
          className="truncate"
          style={{
            fontSize: scaledSubFontSize,
            color: isDarkHeader(colors.headerColor) ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)',
            lineHeight: 1.3,
          }}
        >
          {memberText}
        </div>
      </div>
    </div>
  );
}
