import { useMemo } from 'react';
import { useEditorStore, useLayout, useColorSettings, useTextSettings, useVisibilitySettings, useAvatarConfig, useAnimationSettings } from '@/store/editorStore';
import { MessageReactions } from './MessageReactions';
import type { MessageLayoutConfig } from '@/types/chat';

// RenderableMessage matches the strict schema + denormalized content
interface RenderableMessage {
  id: string;
  senderId: string;
  text: string;
  image?: string;
  timestamp: string;
  reactions: Array<{ id: string; emoji: string; characterId: string }>;
  entryAnimation?: 'fade' | 'slide' | 'scale' | 'none';
  layoutOverrides?: MessageLayoutConfig;
}

interface MessageBubbleProps {
  message: RenderableMessage;
  scale?: number;
  // Typing is now a progress value (0 to 1), or null if not typing
  typingProgress?: number | null;
  animateEntry?: boolean;
  entryDelay?: number;
}

export function MessageBubble({
  message,
  scale = 1,
  typingProgress = null,
  animateEntry = false,
  entryDelay = 0,
}: MessageBubbleProps) {
  const getCharacter = useEditorStore((s) => s.getCharacter);
  const text = useTextSettings();
  const colors = useColorSettings();
  const visibility = useVisibilitySettings();
  const avatar = useAvatarConfig();
  const layout = useLayout();
  const animation = useAnimationSettings();

  const character = getCharacter(message.senderId);
  const isRight = character?.alignment === 'right';
  const isTyping = typingProgress !== null;

  // --- Layout Overrides Merge ---
  const overrides = message.layoutOverrides || {};

  // Colors
  const bubbleColor = overrides.bubbleColor
    ? overrides.bubbleColor
    : (isRight ? colors.rightBubbleColor : colors.leftBubbleColor);

  const textColor = overrides.textColor
    ? overrides.textColor
    : (isRight ? colors.rightTextColor : colors.leftTextColor);

  // Font
  const fontSize = overrides.fontSize || text.messageFontSize;
  const fontFamily = overrides.fontFamily || text.fontFamily;

  // Scale values
  const scaledFontSize = fontSize * scale;
  const scaledNameSize = text.nameFontSize * scale;
  const scaledTimestampSize = text.timestampFontSize * scale;
  const scaledAvatarSize = avatar.size * scale;
  const scaledPadding = 12 * scale;
  const scaledBorderRadius = layout.bubbleRadius * scale;

  // Truncate username
  const displayName = useMemo(() => {
    if (!character) return 'Unknown';
    if (character.name.length > text.maxUsernameLength) {
      return character.name.slice(0, text.maxUsernameLength) + '…';
    }
    return character.name;
  }, [character, text.maxUsernameLength]);

  // --- Scrubbable Typing Animation ---
  // If typing, calculate dot opacity based on progress
  // Progress 0-1 loops through 3 dots roughly every 0.3s relative duration
  // Actually, standard typing animation loops every ~1s. 
  // If we want scrubbable, we map progress directly to the animation frame.
  // Standard wave: dot 1 (0-0.3), dot 2 (0.3-0.6), dot 3(0.6-1)

  // Real "scrubbable" means if I stop at 50%, the dots are frozen at state.
  // We can drive CSS vars or inline styles.

  const typingDots = useMemo(() => {
    if (!isTyping) return null;
    // Map progress (0-1) to an infinite loop look if needed, or structured.
    // E.g., one bounce cycle = 0.2 units of progress?
    // Let's assume progress is "total typing duration progress".
    // A typical typing animation bounces 3 times a second.
    // So cycles = duration / 300?? No, let's keep it simpler for now.

    // We will simply oscillate based on the raw progress value for now
    // This ensures determinism.
    const p = typingProgress || 0;

    // Create a deterministic "wave" offset for each dot
    // dot 1: sin(p * freq)
    // dot 2: sin(p * freq + offset)

    const freq = 30; // Speed of oscillation across the duration

    const getY = (offset: number) => {
      return Math.sin(p * freq + offset) * 4; // 4px amplitude
    };

    return (
      <div className="flex gap-1 items-center h-4 ml-1">
        {[0, 1, 2].map(i => (
          <div key={i}
            className="w-1.5 h-1.5 rounded-full bg-current opacity-80"
            style={{ transform: `translateY(${getY(i)}px)` }}
          />
        ))}
      </div>
    );
  }, [typingProgress, isTyping]);


  // Avatar shape styles
  const avatarShapeClass = useMemo(() => {
    switch (avatar.shape) {
      case 'circle': return 'rounded-full';
      case 'rounded': return 'rounded-lg';
      case 'square': return 'rounded-none';
      default: return 'rounded-full';
    }
  }, [avatar.shape]);

  // Entry Animation
  const animationStyle = useMemo(() => {
    if (!animateEntry) return {};

    const animationType = message.entryAnimation || animation.defaultEntryAnimation;
    const duration = animation.animationDuration;

    switch (animationType) {
      case 'fade':
        return { animation: `fadeIn ${duration}ms ease-out forwards`, animationDelay: `${entryDelay}ms`, opacity: 0 };
      case 'slide':
        return { animation: `${isRight ? 'slideInRight' : 'slideInLeft'} ${duration}ms ease-out forwards`, animationDelay: `${entryDelay}ms`, opacity: 0 };
      case 'scale':
        return { animation: `scaleIn ${duration}ms ease-out forwards`, animationDelay: `${entryDelay}ms`, opacity: 0, transform: 'scale(0.8)' };
      case 'none':
      default:
        return {};
    }
  }, [animateEntry, entryDelay, isRight, message.entryAnimation, animation]);

  // Show name based on position setting
  const showNameAbove = text.namePosition === 'above' && visibility.showUsername;
  const showNameInline = text.namePosition === 'inline' && visibility.showUsername;

  return (
    <div
      className={`flex gap-2 ${isRight ? 'flex-row-reverse' : 'flex-row'}`}
      style={{
        ...animationStyle,
        maxWidth: `${layout.maxBubbleWidth}%`,
        marginLeft: isRight ? 'auto' : 0,
        marginRight: isRight ? 0 : 'auto',
      }}
    >
      {/* Avatar */}
      {visibility.showAvatar && (
        <div
          className={`flex-shrink-0 overflow-hidden ${avatarShapeClass}`}
          style={{
            width: scaledAvatarSize,
            height: scaledAvatarSize,
            borderWidth: avatar.borderWidth * scale,
            borderColor: avatar.borderColor,
            borderStyle: avatar.borderWidth > 0 ? 'solid' : 'none',
          }}
        >
          {character?.avatar ? (
            <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center text-muted-foreground"
              style={{
                backgroundColor: isRight ? colors.rightBubbleColor : colors.leftBubbleColor,
                fontSize: scaledAvatarSize * 0.4,
              }}
            >
              {character?.name?.charAt(0).toUpperCase() || '?'}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div
        className={`flex flex-col ${isRight ? 'items-end' : 'items-start'}`}
        style={{ maxWidth: `calc(100% - ${scaledAvatarSize + 16 * scale}px)` }}
      >
        {/* Username & Timestamp */}
        {(showNameAbove || visibility.showTimestamp) && !isTyping && (
          <div
            className={`flex items-center gap-2 mb-1 ${isRight ? 'flex-row-reverse' : 'flex-row'}`}
            style={{ paddingLeft: scaledPadding / 2, paddingRight: scaledPadding / 2 }}
          >
            {showNameAbove && (
              <span
                className="font-medium"
                style={{
                  fontSize: scaledNameSize,
                  color: isRight ? colors.rightTextColor : colors.leftTextColor,
                }}
              >
                {displayName}
              </span>
            )}
            {visibility.showTimestamp && (
              <span style={{ fontSize: scaledTimestampSize, color: 'hsl(var(--timestamp))' }}>
                {message.timestamp}
              </span>
            )}
          </div>
        )}

        {/* Bubble */}
        <div
          className={`relative ${overrides.customClass || ''}`}
          style={{
            background: bubbleColor,
            color: textColor,
            padding: message.image ? 4 * scale : scaledPadding,
            borderRadius: scaledBorderRadius,
            borderTopLeftRadius: !isRight ? scaledBorderRadius / 3 : scaledBorderRadius,
            borderTopRightRadius: isRight ? scaledBorderRadius / 3 : scaledBorderRadius,
            fontSize: scaledFontSize,
            lineHeight: text.lineHeight,
            fontFamily: fontFamily,
            wordBreak: 'break-word',
          }}
        >
          {showNameInline && !isTyping && (
            <span className="font-semibold mr-2" style={{ fontSize: scaledNameSize }}>
              {displayName}:
            </span>
          )}

          {message.image && !isTyping && (
            <div className="mb-2">
              <img
                src={message.image}
                alt="Message attachment"
                className="rounded max-w-full"
                style={{
                  maxWidth: `${layout.maxBubbleWidth * 3}px`,
                  maxHeight: `${layout.maxBubbleWidth * 4}px`,
                  objectFit: 'cover'
                }}
              />
            </div>
          )}

          {isTyping ? typingDots : (message.text && message.text.trim() && <span>{message.text}</span>)}
        </div>

        {/* Reactions */}
        {visibility.showReactions && message.reactions.length > 0 && (
          <MessageReactions
            reactions={message.reactions}
            scale={scale * colors.reactionSize}
            isRight={isRight}
          />
        )}
      </div>
    </div>
  );
}
