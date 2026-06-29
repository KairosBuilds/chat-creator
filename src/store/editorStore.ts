import { create } from 'zustand';
import type {
  TimelineEvent,
  MessageData,
  Character,
  PlaybackState,
  LayoutSettings,
  TextSettings,
  ColorSettings,
  BackgroundSettings,
  VisibilitySettings,
  AvatarSettings,
  SoundSettings,
  AnimationSettings,
  TypingEvent,
  MessageEvent,
  ReactionEvent
} from '@/types/chat';

interface EditorState {
  groupInfo: {
    name: string;
    photo: string | null;
  };

  // Data
  characters: Character[];
  messageData: Record<string, MessageData>; // id -> data (Legacy support, though we use event.content now)

  // Timeline
  events: TimelineEvent[]; // Ordered by startTime

  // Settings
  layout: LayoutSettings;
  text: TextSettings;
  colors: ColorSettings;
  background: BackgroundSettings;
  visibility: VisibilitySettings;
  avatar: AvatarSettings;
  sound: SoundSettings;
  animation: AnimationSettings;

  // Playback
  playback: PlaybackState;

  // Active Preset Tracking
  activePresetId: string;
}

interface EditorActions {
  // Data Actions
  updateGroupInfo: (info: Partial<EditorState['groupInfo']>) => void;
  setGroupName: (name: string) => void;
  setGroupPhoto: (photo: string | null) => void;
  addCharacter: (character: Omit<Character, 'id'>) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  removeCharacter: (id: string) => void;
  getCharacter: (id: string) => Character | undefined;

  // Timeline Actions
  addMessageSequence: (params: {
    characterId: string;
    text: string;
    image?: string;
    timestamp: string;
    typingDuration: number;
    typingStartTime?: number;
  }) => void;

  addReaction: (params: {
    targetMessageId: string;
    characterId: string;
    emoji: string;
    delay?: number; // Delay from message start
  }) => void;

  updateEvent: (id: string, updates: Partial<TimelineEvent>) => void;
  removeEvent: (id: string) => void;
  removeMessageAndEvents: (messageId: string) => void;

  // Settings Actions
  updateLayout: (settings: Partial<LayoutSettings>) => void;
  updateText: (settings: Partial<TextSettings>) => void;
  updateColors: (settings: Partial<ColorSettings>) => void;
  updateBackground: (settings: Partial<BackgroundSettings>) => void;
  updateVisibility: (settings: Partial<VisibilitySettings>) => void;
  updateAvatar: (settings: Partial<AvatarSettings>) => void;
  updateSound: (settings: Partial<SoundSettings>) => void;
  updateAnimation: (settings: Partial<AnimationSettings>) => void;
  setActivePresetId: (id: string) => void;

  // Playback Actions
  play: () => void;
  pause: () => void;
  stop: () => void;
  restart: () => void;
  seek: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  tick: (deltaTime: number) => void;

  // Avatar Config Alias
  updateAvatarConfig: (settings: Partial<AvatarSettings>) => void;
}

// Initial state with some demo data matching strict schema
const createInitialState = (): EditorState => ({
  groupInfo: {
    name: 'Group Chat',
    photo: null,
  },
  activePresetId: 'imessage', // Default preset
  characters: [
    { id: 'char-1', name: 'Alex', avatar: null, alignment: 'left' },
    { id: 'char-2', name: 'Jordan', avatar: null, alignment: 'right' },
  ],
  messageData: {
    'msg-1': { id: 'msg-1', characterId: 'char-1', text: 'Hey! Did you see the news?', createdAt: '10:30 AM' },
    'msg-2': { id: 'msg-2', characterId: 'char-2', text: 'No, what happened? 😱', createdAt: '10:31 AM' },
  },
  events: [
    // Message 1 Sequence
    {
      id: 'evt-1',
      type: 'typing',
      startTime: 0,
      duration: 1500,
      senderId: 'char-1',
      layer: 1,
      style: { style: 'dots', color: 'hsl(215, 15%, 55%)' }
    },
    {
      id: 'evt-2',
      type: 'message',
      startTime: 1500,
      messageId: 'msg-1',
      senderId: 'char-1',
      layer: 2,
      content: 'Hey! Did you see the news?'
    },

    // Message 2 Sequence
    {
      id: 'evt-3',
      type: 'typing',
      startTime: 2500,
      duration: 1200,
      senderId: 'char-2',
      layer: 1,
      style: { style: 'dots', color: 'hsl(187, 85%, 53%)' }
    },
    {
      id: 'evt-4',
      type: 'message',
      startTime: 3700,
      messageId: 'msg-2',
      senderId: 'char-2',
      layer: 2,
      content: 'No, what happened? 😱'
    },

    // Reaction to Msg 1
    {
      id: 'evt-5',
      type: 'reaction',
      startTime: 5000,
      targetMessageId: 'msg-1',
      reaction: '😮',
      senderId: 'char-2',
      layer: 3,
      animation: { type: 'pop', duration: 400 }
    },
  ],
  playback: {
    currentTime: 0,
    duration: 6000,
    isPlaying: false,
    playbackSpeed: 1,
  },
  layout: {
    aspectRatio: { preset: '9:16', width: 1080, height: 1920 },
    padding: 16,
    safeMargins: 20,
    messageSpacing: 12,
    headerHeight: 72,
    headerAvatarSize: 44,
    headerTitleFontSize: 16,
    headerSubtitleFontSize: 12,
    maxVisibleMessages: 6,
    bubbleRadius: 16,
    maxBubbleWidth: 85,
  },
  text: {
    fontFamily: 'Geist Sans',
    messageFontSize: 16,
    nameFontSize: 13,
    timestampFontSize: 11,
    lineHeight: 1.4,
    emojiScale: 1.2,
    maxUsernameLength: 15,
    namePosition: 'above',
  },
  colors: {
    leftBubbleColor: 'hsl(220, 15%, 22%)',
    rightBubbleColor: 'hsl(187, 85%, 53%)',
    leftTextColor: 'hsl(210, 20%, 95%)',
    rightTextColor: 'hsl(220, 20%, 7%)',
    headerColor: 'hsl(220, 18%, 8%)',
    reactionColor: 'hsl(220, 15%, 25%)',
    reactionSize: 1,
  },
  background: {
    type: 'solid',
    solidColor: 'hsl(220, 18%, 12%)',
    gradientDirection: 'to bottom',
    gradientPrimaryColor: 'hsl(220, 18%, 12%)',
    gradientSecondaryColor: 'hsl(220, 18%, 8%)',
    image: null,
    imageOpacity: 1,
    imageFit: 'cover',
    blurAmount: 0,
    overlayOpacity: 0.2,
  },
  visibility: {
    showAvatar: true,
    showUsername: true,
    showTimestamp: true,
    showReactions: true,
    showHeader: true,
  },
  avatar: {
    size: 40,
    shape: 'circle',
    borderWidth: 0,
    borderColor: 'hsl(187, 85%, 53%)',
  },
  sound: {
    enabled: true,
    volume: 0.5,
    // Paths to local assets
    typingSound: '/sounds/Typing.mp3',
    sendSound: '/sounds/Send.mp3',
    reactionSound: '/sounds/Reaction.mp3',
  },
  animation: {
    defaultEntryAnimation: 'slide',
    animationDuration: 300,
    typingIndicatorEnabled: true,
  },
});

export const useEditorStore = create<EditorState & EditorActions>((set, get) => ({
  ...createInitialState(),

  // --- Data Actions ---
  updateGroupInfo: (info) => set((state) => ({ groupInfo: { ...state.groupInfo, ...info } })),
  setGroupName: (name) => set((state) => ({ groupInfo: { ...state.groupInfo, name } })),
  setGroupPhoto: (photo) => set((state) => ({ groupInfo: { ...state.groupInfo, photo } })),
  addCharacter: (char) => set((state) => ({
    characters: [...state.characters, { ...char, id: `char-${Date.now()}` }]
  })),
  updateCharacter: (id, updates) => set((state) => ({
    characters: state.characters.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  removeCharacter: (id) => set((state) => ({
    characters: state.characters.filter(c => c.id !== id)
  })),
  getCharacter: (id) => get().characters.find(c => c.id === id),

  // --- Timeline Actions ---
  addMessageSequence: ({ characterId, text, image, timestamp, typingDuration, typingStartTime }) => set((state) => {
    const messageId = `msg-${Date.now()}`;
    const newMessageData: MessageData = { id: messageId, characterId, text, createdAt: timestamp }; // For legacy

    const lastEvent = state.events[state.events.length - 1];
    const start = typingStartTime ?? (lastEvent ? lastEvent.startTime + (lastEvent.duration || 0) + 500 : 0);

    const typingEvent: TypingEvent = {
      id: `evt-type-${Date.now()}`,
      type: 'typing',
      startTime: start,
      duration: typingDuration,
      senderId: characterId,
      layer: 1,
      style: { style: 'dots' }
    };

    const messageEvent: MessageEvent = {
      id: `evt-msg-${Date.now()}`,
      type: 'message',
      startTime: start + typingDuration,
      messageId,
      senderId: characterId,
      layer: 2,
      content: text,
      image: image
    };

    const newEvents = [...state.events, typingEvent, messageEvent].sort((a, b) => a.startTime - b.startTime);
    const newDuration = Math.max(state.playback.duration, messageEvent.startTime + 2000);

    return {
      messageData: { ...state.messageData, [messageId]: newMessageData },
      events: newEvents as TimelineEvent[],
      playback: { ...state.playback, duration: newDuration }
    };
  }),

  addReaction: ({ targetMessageId, characterId, emoji, delay = 500 }) => set((state) => {
    const messageEvent = state.events.find(e => e.type === 'message' && (e as MessageEvent).messageId === targetMessageId);
    if (!messageEvent) return state;

    const startTime = messageEvent.startTime + delay;

    const reactionEvent: ReactionEvent = {
      id: `evt-react-${Date.now()}`,
      type: 'reaction',
      startTime,
      targetMessageId,
      reaction: emoji,
      senderId: characterId,
      layer: 3,
      animation: { type: 'pop', duration: 300 }
    };

    const newEvents = [...state.events, reactionEvent].sort((a, b) => a.startTime - b.startTime);
    const newDuration = Math.max(state.playback.duration, startTime + 2000);

    return {
      events: newEvents as TimelineEvent[],
      playback: { ...state.playback, duration: newDuration }
    };
  }),

  updateEvent: (id, updates) => set((state) => {
    const newEvents = state.events.map(e => e.id === id ? { ...e, ...updates } as TimelineEvent : e)
      .sort((a, b) => a.startTime - b.startTime);
    return { events: newEvents };
  }),

  removeEvent: (id) => set((state) => ({
    events: state.events.filter(e => e.id !== id)
  })),

  removeMessageAndEvents: (messageId) => set((state) => {
    const remainingMessageData: Record<string, MessageData> = {};
    for (const [key, val] of Object.entries(state.messageData)) {
      if (key !== messageId) remainingMessageData[key] = val;
    }
    const remainingEvents = state.events.filter(e => {
      if (e.type === 'message' && (e as MessageEvent).messageId === messageId) return false;
      if (e.type === 'reaction' && (e as ReactionEvent).targetMessageId === messageId) return false;
      return true;
    });
    return {
      messageData: remainingMessageData,
      events: remainingEvents
    };
  }),


  // --- Settings Actions ---
  updateLayout: (s) => set((state) => ({ layout: { ...state.layout, ...s } })),
  updateText: (s) => set((state) => ({ text: { ...state.text, ...s } })),
  updateColors: (s) => set((state) => ({ colors: { ...state.colors, ...s } })),
  updateBackground: (s) => set((state) => ({ background: { ...state.background, ...s } })),
  updateVisibility: (s) => set((state) => ({ visibility: { ...state.visibility, ...s } })),
  updateAvatar: (s) => set((state) => ({ avatar: { ...state.avatar, ...s } })),
  updateSound: (s) => set((state) => ({ sound: { ...state.sound, ...s } })),
  updateAnimation: (s) => set((state) => ({ animation: { ...state.animation, ...s } })),
  setActivePresetId: (id) => set(() => ({ activePresetId: id })), // Simple setter

  // --- Playback Actions ---
  play: () => set((state) => ({ playback: { ...state.playback, isPlaying: true } })),
  pause: () => set((state) => ({ playback: { ...state.playback, isPlaying: false } })),
  stop: () => set((state) => ({ playback: { ...state.playback, isPlaying: false, currentTime: 0 } })),
  seek: (time) => set((state) => ({ playback: { ...state.playback, currentTime: Math.max(0, Math.min(time, state.playback.duration)) } })),
  setPlaybackSpeed: (speed) => set((state) => ({ playback: { ...state.playback, playbackSpeed: speed } })),

  tick: (deltaTime) => set((state) => {
    if (!state.playback.isPlaying) return state;

    const newTime = state.playback.currentTime + deltaTime;

    if (newTime >= state.playback.duration) {
      return {
        playback: { ...state.playback, currentTime: state.playback.duration, isPlaying: false }
      };
    }

    return {
      playback: { ...state.playback, currentTime: newTime }
    };
  }),

  // --- Additional Playback Actions ---
  restart: () => set((state) => ({ playback: { ...state.playback, isPlaying: false, currentTime: 0 } })),

  // --- Avatar Config Alias ---
  updateAvatarConfig: (settings) => set((state) => ({ avatar: { ...state.avatar, ...settings } })),
}));

// --- Selectors ---
export const useGroupInfo = () => useEditorStore((s) => s.groupInfo);
export const useLayout = () => useEditorStore((s) => s.layout);
export const useTextSettings = () => useEditorStore((s) => s.text);
export const useColorSettings = () => useEditorStore((s) => s.colors);
export const useBackground = () => useEditorStore((s) => s.background);
export const useVisibilitySettings = () => useEditorStore((s) => s.visibility);
export const useAvatarConfig = () => useEditorStore((s) => s.avatar);
export const useSoundSettings = () => useEditorStore((s) => s.sound);
export const useAnimationSettings = () => useEditorStore((s) => s.animation);
export const useCharacters = () => useEditorStore((s) => s.characters);
export const usePlayback = () => useEditorStore((s) => s.playback);
export const useActivePresetId = () => useEditorStore((s) => s.activePresetId);
