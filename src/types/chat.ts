export type EventType = 'typing' | 'message' | 'reaction';

export interface BaseEvent {
  id: string;
  type: EventType;
  startTime: number; // ms from start of timeline
  duration?: number; // ms, optional
  layer: number; // For rendering order
  senderId: string; // "senderId" is the new standard (was characterId)
}

export interface TypingStyleConfig {
  style: 'dots' | 'wave' | 'bubble';
  color?: string;
  size?: number;
}

export interface MessageLayoutConfig {
  bubbleColor?: string;
  textColor?: string;
  fontSize?: number;
  fontFamily?: string;
  align?: 'left' | 'right' | 'center';
  customClass?: string;
}

export interface ReactionAnimationConfig {
  type: 'pop' | 'bounce' | 'fade';
  duration: number;
}

export interface TypingEvent extends BaseEvent {
  type: 'typing';
  duration: number; // Required for typing
  style: TypingStyleConfig;
}

export interface MessageEvent extends BaseEvent {
  type: 'message';
  messageId: string; // Unique ref to message logic
  content: string; // Denormalized content for direct access
  image?: string; // Optional image data URL for image messages
  layoutOverrides?: MessageLayoutConfig;
}

export interface ReactionEvent extends BaseEvent {
  type: 'reaction';
  targetMessageId: string;
  reaction: string; // The EMOJI itself
  animation: ReactionAnimationConfig;
}

export type TimelineEvent = TypingEvent | MessageEvent | ReactionEvent;

// --- Static Data (Still used for global character definitions) ---
export interface Character {
  id: string;
  name: string;
  avatar: string | null;
  alignment: 'left' | 'right';
}

// --- Global Settings (Fallback if no override) ---
export interface PlaybackState {
  currentTime: number; // ms
  duration: number; // ms
  isPlaying: boolean;
  playbackSpeed: number; // 1x, 1.5x, etc.
}

export type AspectRatioPreset = '9:16' | '16:9' | '1:1' | 'custom';

export interface LayoutSettings {
  aspectRatio: {
    preset: AspectRatioPreset;
    width: number;
    height: number;
  };
  padding: number;
  safeMargins: number;
  messageSpacing: number;
  headerHeight: number;
  headerAvatarSize: number;
  headerTitleFontSize: number;
  headerSubtitleFontSize: number;
  maxVisibleMessages: number;
  bubbleRadius: number;
  maxBubbleWidth: number; // percentage
}

export interface TextSettings {
  fontFamily: string;
  messageFontSize: number;
  nameFontSize: number;
  timestampFontSize: number;
  lineHeight: number;
  emojiScale: number;
  maxUsernameLength: number;
  namePosition: 'above' | 'inline';
}

export interface ColorSettings {
  leftBubbleColor: string;
  rightBubbleColor: string;
  leftTextColor: string;
  rightTextColor: string;
  headerColor: string;
  reactionColor: string;
  reactionSize: number;
}

export interface BackgroundSettings {
  type: 'solid' | 'gradient' | 'image';
  solidColor: string;
  gradientDirection: string;
  gradientPrimaryColor: string;
  gradientSecondaryColor: string;
  image: string | null;
  imageOpacity: number;
  imageFit: 'cover' | 'contain';
  // Blur settings
  blurAmount: number; // px
  overlayOpacity: number; // 0-1
}

export interface VisibilitySettings {
  showAvatar: boolean;
  showUsername: boolean;
  showTimestamp: boolean;
  showReactions: boolean;
  showHeader: boolean;
}

export interface AvatarSettings {
  size: number;
  shape: 'circle' | 'rounded' | 'square';
  borderWidth: number;
  borderColor: string;
}

export interface SoundSettings {
  enabled: boolean;
  volume: number;
  // Local asset paths
  typingSound: string;
  sendSound: string;
  reactionSound: string;
}

export type SoundTriggerType = 'typing' | 'send' | 'reaction';

export interface AnimationSettings {
  defaultEntryAnimation: 'fade' | 'slide' | 'scale' | 'none';
  animationDuration: number;
  typingIndicatorEnabled: boolean;
}

// For legacy compat (if any) or helper types
export interface MessageData {
  id: string;
  text: string;
  characterId: string;
  createdAt: string;
}
