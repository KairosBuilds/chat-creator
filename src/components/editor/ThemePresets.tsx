import { useEffect } from 'react';
import { useEditorStore, useActivePresetId } from '@/store/editorStore';
import { useThemeStore } from '@/store/themeStore';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { MessageSquare, Smartphone, Instagram, MessageCircle, Send, Moon, Sun, Bot } from 'lucide-react';
import type { TextSettings, VisibilitySettings, LayoutSettings, AvatarSettings } from '@/types/chat';

interface ThemeColors {
  leftBubbleColor: string;
  rightBubbleColor: string;
  leftTextColor: string;
  rightTextColor: string;
  headerColor: string;
  reactionColor: string;
  reactionSize?: number;
}

interface ThemeBackground {
  type: 'solid' | 'gradient' | 'image';
  solidColor: string;
  gradientDirection?: string;
  gradientPrimaryColor?: string;
  gradientSecondaryColor?: string;
  image?: string | null;
  imageOpacity?: number;
}

interface ThemePreset {
  id: string;
  name: string;
  icon: React.ReactNode;
  light: {
    colors: ThemeColors;
    background: ThemeBackground;
  };
  dark: {
    colors: ThemeColors;
    background: ThemeBackground;
  };
  layout: Partial<LayoutSettings>;
  avatar: Partial<AvatarSettings>;
  text: Partial<TextSettings>;
  visibility: Partial<VisibilitySettings>;
}

const themePresets: ThemePreset[] = [
  {
    id: 'imessage',
    name: 'iMessage',
    icon: <Smartphone size={16} className="text-[#007AFF]" />,
    light: {
      colors: {
        leftBubbleColor: '#e9e9eb',
        rightBubbleColor: '#007aff',
        leftTextColor: '#000000',
        rightTextColor: '#ffffff',
        headerColor: '#f5f5f5eb',
        reactionColor: '#ffffff',
      },
      background: { type: 'solid', solidColor: '#ffffff' },
    },
    dark: {
      colors: {
        leftBubbleColor: '#262628',
        rightBubbleColor: '#007aff',
        leftTextColor: '#ffffff',
        rightTextColor: '#ffffff',
        headerColor: '#1e1e1ebb',
        reactionColor: '#262628',
      },
      background: { type: 'solid', solidColor: '#000000' },
    },
    layout: {
      bubbleRadius: 18,
      messageSpacing: 4,
      headerHeight: 50,
      padding: 12,
    },
    avatar: { shape: 'circle', size: 30, borderWidth: 0 },
    text: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      messageFontSize: 16,
      nameFontSize: 11,
      timestampFontSize: 10,
      lineHeight: 1.3,
    },
    visibility: {
      showAvatar: true, // FORCED VISIBILITY
      showUsername: true, // FORCED VISIBILITY
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: <MessageSquare size={16} className="text-[#008069]" />,
    light: {
      colors: {
        leftBubbleColor: '#ffffff',
        rightBubbleColor: '#d9fdd3',
        leftTextColor: '#111b21',
        rightTextColor: '#111b21',
        headerColor: '#008069',
        reactionColor: '#ffffff',
      },
      background: { type: 'solid', solidColor: '#efeae2' },
    },
    dark: {
      colors: {
        leftBubbleColor: '#202c33',
        rightBubbleColor: '#005c4b',
        leftTextColor: '#e9edef',
        rightTextColor: '#e9edef',
        headerColor: '#202c33',
        reactionColor: '#202c33',
      },
      background: { type: 'solid', solidColor: '#0b141a' },
    },
    layout: {
      bubbleRadius: 10,
      messageSpacing: 4,
      headerHeight: 60,
      padding: 8,
    },
    avatar: { shape: 'circle', size: 40, borderWidth: 0 },
    text: {
      fontFamily: 'Helvetica Neue, Helvetica, Arial, sans-serif',
      messageFontSize: 14.5,
      nameFontSize: 12.5,
      timestampFontSize: 11,
      lineHeight: 1.35,
    },
    visibility: {
      showAvatar: true, // FORCED VISIBILITY
      showUsername: true, // FORCED VISIBILITY
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
  {
    id: 'telegram',
    name: 'Telegram',
    icon: <Send size={16} className="text-[#2481cc]" />,
    light: {
      colors: {
        leftBubbleColor: '#ffffff',
        rightBubbleColor: '#eeffde',
        leftTextColor: '#000000',
        rightTextColor: '#000000',
        headerColor: '#517da2',
        reactionColor: '#ffffff',
      },
      background: { type: 'solid', solidColor: '#99badd' },
    },
    dark: {
      colors: {
        leftBubbleColor: '#182533',
        rightBubbleColor: '#2b5278',
        leftTextColor: '#ffffff',
        rightTextColor: '#ffffff',
        headerColor: '#17212b',
        reactionColor: '#182533',
      },
      background: { type: 'solid', solidColor: '#0e1621' },
    },
    layout: {
      bubbleRadius: 10,
      messageSpacing: 6,
      headerHeight: 52,
      padding: 10,
    },
    avatar: { shape: 'circle', size: 42, borderWidth: 0 },
    text: {
      fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
      messageFontSize: 16,
      nameFontSize: 14,
      timestampFontSize: 12,
      lineHeight: 1.4,
    },
    visibility: {
      showAvatar: true, // FORCED VISIBILITY
      showUsername: true, // FORCED VISIBILITY
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram size={16} className="text-[#a033ff]" />,
    light: {
      colors: {
        leftBubbleColor: '#efefef',
        rightBubbleColor: 'linear-gradient(135deg, #0095f6 0%, #a033ff 100%)',
        leftTextColor: '#000000',
        rightTextColor: '#ffffff',
        headerColor: '#ffffff',
        reactionColor: '#efefef',
      },
      background: { type: 'solid', solidColor: '#ffffff' },
    },
    dark: {
      colors: {
        leftBubbleColor: '#262626',
        rightBubbleColor: 'linear-gradient(135deg, #0095f6 0%, #a033ff 100%)',
        leftTextColor: '#ffffff',
        rightTextColor: '#ffffff',
        headerColor: '#000000',
        reactionColor: '#262626',
      },
      background: { type: 'solid', solidColor: '#000000' },
    },
    layout: {
      bubbleRadius: 22,
      messageSpacing: 8,
      headerHeight: 60,
      padding: 16,
    },
    avatar: { shape: 'circle', size: 32, borderWidth: 0 },
    text: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      messageFontSize: 15,
      nameFontSize: 12,
      timestampFontSize: 10,
      lineHeight: 1.4,
    },
    visibility: {
      showAvatar: true, // FORCED VISIBILITY
      showUsername: true, // FORCED VISIBILITY
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
  {
    id: 'discord',
    name: 'Discord',
    icon: <MessageCircle size={16} className="text-[#5865F2]" />,
    light: {
      colors: {
        leftBubbleColor: 'transparent',
        rightBubbleColor: 'transparent',
        leftTextColor: '#2e3338',
        rightTextColor: '#2e3338',
        headerColor: '#ffffff',
        reactionColor: '#f2f3f5',
      },
      background: { type: 'solid', solidColor: '#ffffff' },
    },
    dark: {
      colors: {
        leftBubbleColor: 'transparent',
        rightBubbleColor: 'transparent',
        leftTextColor: '#dcddde',
        rightTextColor: '#dcddde',
        headerColor: '#36393f',
        reactionColor: '#2f3136',
      },
      background: { type: 'solid', solidColor: '#36393f' },
    },
    layout: {
      bubbleRadius: 0,
      messageSpacing: 4,
      headerHeight: 48,
      padding: 16,
    },
    avatar: { shape: 'circle', size: 40 },
    text: {
      fontFamily: 'gg sans, Whitney, "Helvetica Neue", Helvetica, Arial, sans-serif',
      messageFontSize: 16,
      nameFontSize: 16,
    },
    visibility: {
      showAvatar: true, // FORCED VISIBILITY
      showUsername: true, // FORCED VISIBILITY
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    icon: <Bot size={16} className="text-[#10A37F]" />,
    light: {
      colors: {
        leftBubbleColor: '#f7f7f8',
        rightBubbleColor: '#10A37F',
        leftTextColor: '#353740',
        rightTextColor: '#ffffff',
        headerColor: '#ffffff',
        reactionColor: '#f7f7f8',
      },
      background: { type: 'solid', solidColor: '#ffffff' },
    },
    dark: {
      colors: {
        leftBubbleColor: '#444654',
        rightBubbleColor: '#10A37F',
        leftTextColor: '#ECECF1',
        rightTextColor: '#ffffff',
        headerColor: '#202123',
        reactionColor: '#444654',
      },
      background: { type: 'solid', solidColor: '#343541' },
    },
    layout: {
      bubbleRadius: 8,
      messageSpacing: 12,
      headerHeight: 50,
      padding: 16,
    },
    avatar: { shape: 'circle', size: 30, borderWidth: 0 },
    text: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Söhne", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      messageFontSize: 16,
      nameFontSize: 14,
      timestampFontSize: 12,
      lineHeight: 1.5,
    },
    visibility: {
      showAvatar: true,
      showUsername: true,
      showTimestamp: true,
      showHeader: true,
      showReactions: true,
    }
  },
];

export function ThemePresets() {
  const updateColors = useEditorStore((s) => s.updateColors);
  const updateBackground = useEditorStore((s) => s.updateBackground);
  const updateLayout = useEditorStore((s) => s.updateLayout);
  const updateAvatarConfig = useEditorStore((s) => s.updateAvatarConfig);
  const updateText = useEditorStore((s) => s.updateText);
  const updateVisibility = useEditorStore((s) => s.updateVisibility);

  const activePresetId = useActivePresetId();
  const setActivePresetId = useEditorStore((s) => s.setActivePresetId);

  const { theme: appTheme, toggleTheme, canvasTheme, toggleCanvasTheme } = useThemeStore();
  const isDarkMode = canvasTheme === 'dark';

  const applyTheme = (preset: ThemePreset) => {
    setActivePresetId(preset.id);
    const mode = isDarkMode ? preset.dark : preset.light;

    updateColors(mode.colors);
    updateBackground({
      type: mode.background.type,
      solidColor: mode.background.solidColor,
      gradientDirection: mode.background.gradientDirection ?? 'to bottom',
      gradientPrimaryColor: mode.background.gradientPrimaryColor ?? '#000000',
      gradientSecondaryColor: mode.background.gradientSecondaryColor ?? '#000000',
      image: mode.background.image ?? null,
      imageOpacity: mode.background.imageOpacity ?? 1,
    });
    updateLayout(preset.layout);
    updateAvatarConfig(preset.avatar);
    updateText(preset.text);
    updateVisibility(preset.visibility);
  };

  // Re-apply theme when mode changes or preset changes (reactivity)
  useEffect(() => {
    const preset = themePresets.find(p => p.id === activePresetId);
    if (preset) {
      // We call applyTheme, but we don't want to loop setActivePresetId -> useEffect -> applyTheme -> setActivePresetId
      // So we strictly apply the visual parts here, or just call applyTheme is fine if setActivePresetId is stable/deduped
      // To be safe, let's extract the visual application logic or just invoke it.
      // Since applyTheme sets ID, it might re-trigger if ID changes, but ID is matching already.

      const mode = isDarkMode ? preset.dark : preset.light;
      updateColors(mode.colors);
      updateBackground({
        type: mode.background.type,
        solidColor: mode.background.solidColor,
        gradientDirection: mode.background.gradientDirection ?? 'to bottom',
        gradientPrimaryColor: mode.background.gradientPrimaryColor ?? '#000000',
        gradientSecondaryColor: mode.background.gradientSecondaryColor ?? '#000000',
        image: mode.background.image ?? null,
        imageOpacity: mode.background.imageOpacity ?? 1,
      });
      // We DON'T re-apply layout/avatar/text/visibility just on Dark/Light toggle to preserve user tweaks?
      // Actually, presets usually define different colors for dark/light, but layout is shared.
      // Let's only update colors/background on mode switch.
    }
  }, [activePresetId, isDarkMode, updateColors, updateBackground]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Presets</Label>
        <div className="flex items-center gap-2">
          <Sun size={12} className={!isDarkMode ? "text-primary" : "text-muted-foreground"} />
          <Switch
            checked={isDarkMode}
            onCheckedChange={toggleCanvasTheme}
            className="scale-75"
          />
          <Moon size={12} className={isDarkMode ? "text-primary" : "text-muted-foreground"} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-3 border-b border-border pb-2">
        <span className="text-[11px] text-muted-foreground">Editor theme:</span>
        <button
          onClick={toggleTheme}
          className="text-[11px] flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
        >
          {appTheme === 'dark' ? <Moon size={11} /> : <Sun size={11} />}
          {appTheme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {themePresets.map((preset) => (
          <Button
            key={preset.id}
            variant={activePresetId === preset.id ? "default" : "outline"}
            size="sm"
            className="h-9 justify-start gap-2 text-xs font-normal"
            onClick={() => applyTheme(preset)}
          >
            {preset.icon}
            {preset.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
