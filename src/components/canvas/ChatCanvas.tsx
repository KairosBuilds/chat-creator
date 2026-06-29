import { useEffect, useRef, useMemo } from 'react';
import { useEditorStore } from '@/store/editorStore';
import { useThemeStore } from '@/store/themeStore';
import { MessageBubble } from './MessageBubble';
import { ChatHeader } from './ChatHeader';
import { useSoundPlayer } from '@/hooks/useSoundPlayer';
import type { MessageEvent, TypingEvent, ReactionEvent } from '@/types/chat';

interface ChatCanvasProps {
  scale?: number;
  canvasWidth?: number;
  canvasHeight?: number;
}

export function ChatCanvas({ scale = 1, canvasWidth, canvasHeight }: ChatCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPlayedEvents = useRef<Set<string>>(new Set());
  const { playSound, stopAllSounds } = useSoundPlayer();

  // Selectors
  const layout = useEditorStore((s) => s.layout);
  const background = useEditorStore((s) => s.background);
  const events = useEditorStore((s) => s.events);
  const currentTime = useEditorStore((s) => s.playback.currentTime);
  const messageData = useEditorStore((s) => s.messageData); // Keeping for legacy reference
  const visibility = useEditorStore((s) => s.visibility);
  const { canvasTheme } = useThemeStore();

  const activeEvents = useMemo(() => {
    return events.filter(e => {
      // Event has started
      if (e.startTime > currentTime) return false;

      // Event has ended (only applies to Typing currently)
      if (e.type === 'typing' && e.duration && (e.startTime + e.duration) < currentTime) return false;

      return true;
    }).sort((a, b) => {
      // Stable sort by startTime then layer
      if (a.startTime === b.startTime) return a.layer - b.layer;
      return a.startTime - b.startTime;
    });
  }, [events, currentTime]);

  const renderItems = useMemo(() => {
    const items: React.ReactNode[] = [];

    // Helper to get reaction events for a message
    const getReactionsForMessage = (msgId: string) => {
      return activeEvents
        .filter((e): e is ReactionEvent => e.type === 'reaction' && (e as ReactionEvent).targetMessageId === msgId)
        .map(e => ({
          id: e.id,
          emoji: e.reaction,
          characterId: e.senderId
        }));
    };

    // Build a list of renderable message objects
    let messageEvents = activeEvents.filter(e => e.type === 'message') as MessageEvent[];

    // Enforce max visible messages - show only the N most recent
    if (messageEvents.length > layout.maxVisibleMessages) {
      const cutoffTime = messageEvents[messageEvents.length - layout.maxVisibleMessages].startTime;
      messageEvents = messageEvents.filter(e => e.startTime >= cutoffTime);
    }

    messageEvents.forEach((msgEvent) => {
      const typingEvent = activeEvents.find(
        e => e.type === 'typing' && e.senderId === msgEvent.senderId && e.startTime < msgEvent.startTime
      ) as TypingEvent | undefined;

      const isTypingNow = typingEvent && typingEvent.duration
        ? currentTime >= typingEvent.startTime && currentTime < (typingEvent.startTime + typingEvent.duration)
        : false;

      const typingProgress = isTypingNow && typingEvent
        ? Math.min(1, (currentTime - typingEvent.startTime) / typingEvent.duration)
        : null;

      const reactions = getReactionsForMessage(msgEvent.messageId);

      // Determine animation
      const shouldAnimate = msgEvent.startTime <= currentTime && msgEvent.startTime > (currentTime - 500);
      const entryDelay = shouldAnimate ? Math.max(0, msgEvent.startTime - currentTime) : 0;

      items.push(
        <MessageBubble
          key={msgEvent.id}
          message={{
            id: msgEvent.messageId,
            senderId: msgEvent.senderId,
            text: msgEvent.content,
            image: msgEvent.image,
            timestamp: messageData[msgEvent.messageId]?.createdAt || '',
            reactions,
            entryAnimation: msgEvent.layoutOverrides?.customClass as 'fade' | 'slide' | 'scale' | 'none' | undefined,
          }}
          scale={scale}
          typingProgress={typingProgress}
          animateEntry={shouldAnimate}
          entryDelay={entryDelay}
        />
      );
    });

    // Handle standalone typing events (if any, not associated with a message yet)
    activeEvents.forEach((event) => {
      if (event.type === 'typing') {
        const typeEvent = event as TypingEvent;
        const elapsed = currentTime - typeEvent.startTime;
        const duration = typeEvent.duration || 1000;
        const progress = Math.min(1, Math.max(0, elapsed / duration));

        items.push(
          <MessageBubble
            key={event.id}
            message={{
              id: event.id,
              senderId: typeEvent.senderId,
              text: '...',
              timestamp: '',
              reactions: [],
              entryAnimation: 'fade',
            }}
            scale={scale}
            typingProgress={progress}
          />
        );
      }
    });
    return items;
  }, [activeEvents, messageData, scale, currentTime, layout.maxVisibleMessages]);

  // Play sounds when events trigger
  useEffect(() => {
    activeEvents.forEach((event) => {
      // Skip if we already played sound for this event
      if (lastPlayedEvents.current.has(event.id)) return;

      // Check if event just started (within 100ms threshold)
      if (currentTime >= event.startTime && currentTime < event.startTime + 100) {
        // Stop all previous sounds before playing new one
        stopAllSounds();

        if (event.type === 'typing') {
          playSound('typing');
          lastPlayedEvents.current.add(event.id);
        } else if (event.type === 'message') {
          playSound('send');
          lastPlayedEvents.current.add(event.id);
        } else if (event.type === 'reaction') {
          playSound('reaction');
          lastPlayedEvents.current.add(event.id);
        }
      }
    });

    // Clean up old played events when timeline resets
    if (currentTime === 0) {
      lastPlayedEvents.current.clear();
      stopAllSounds();
    }
  }, [activeEvents, currentTime, playSound, stopAllSounds]);


  // Auto-scroll to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [renderItems.length]);

  const containerStyle = {
    fontFamily: 'Inter, sans-serif',
    padding: `${layout.safeMargins}px`,
  };

  const effectiveWidth = canvasWidth ?? layout.aspectRatio.width;
  const effectiveHeight = canvasHeight ?? layout.aspectRatio.height;

  const innerStyle = {
    maxWidth: `${effectiveWidth}px`,
    minHeight: '100%',
    margin: '0 auto',
    padding: `${layout.padding}px`,
    display: 'flex',
    flexDirection: 'column' as const,
    gap: `${layout.messageSpacing}px`,
    justifyContent: 'flex-end',
  };

  return (
    <div className="w-full h-full overflow-hidden bg-black/90 flex items-center justify-center">
      <div
        style={{
          width: effectiveWidth * scale,
          height: effectiveHeight * scale,
          background: background.type === 'gradient'
            ? `linear-gradient(${background.gradientDirection}, ${background.gradientPrimaryColor}, ${background.gradientSecondaryColor})`
            : background.solidColor,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
        data-canvas-theme={canvasTheme}
        className={`overflow-hidden shadow-2xl origin-center`}
      >
        {/* Background Image Layer */}
        {background.image && (
          <div className="absolute inset-0 z-0">
            <img
              src={background.image}
              alt=""
              className="w-full h-full"
              style={{
                opacity: background.imageOpacity,
                objectFit: background.imageFit,
                filter: background.blurAmount > 0 ? `blur(${background.blurAmount}px)` : undefined,
              }}
            />
            {/* Overlay */}
            <div
              className="absolute inset-0"
              style={{ backgroundColor: `rgba(0,0,0, ${background.overlayOpacity})` }}
            />
          </div>
        )}

        {/* Header */}
        {visibility.showHeader && (
          <div className="relative z-10">
            <ChatHeader scale={scale} />
          </div>
        )}

        {/* Message Area */}
        <div
          ref={containerRef}
          className="relative w-full flex-1 overflow-y-auto no-scrollbar scroll-smooth z-10"
          style={containerStyle}
        >
          <div style={innerStyle} className="min-h-full justify-end pb-4">
            {renderItems}
          </div>
        </div>
      </div>
    </div>
  );
}
