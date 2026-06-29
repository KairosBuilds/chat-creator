import { useState, useMemo } from 'react';
import { useLayout } from '@/store/editorStore';
import { ChatCanvas } from '@/components/canvas';
import {
  SceneTimeline,
  CharacterManager,
  PlaybackControls,
  CreatorPanel,
  PageSettings,
  ChatSettings,
  ColorSettings,
  AdvancedSettings,
  ThemePresets,
} from '@/components/editor';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/store/themeStore';
import { Video, Palette, Type, Settings2, Users, Layout as LayoutIcon, Plus, Sun, Moon } from 'lucide-react';

export default function EditorPage() {
  const layout = useLayout();
  const { theme, toggleTheme } = useThemeStore();
  const [zoom, setZoom] = useState(100);

  // Calculate preview scale to fit in the canvas area dynamically
  const previewScale = useMemo(() => {
    const maxWidth = 600;
    const maxHeight = 900;
    const scaleX = maxWidth / layout.aspectRatio.width;
    const scaleY = maxHeight / layout.aspectRatio.height;
    // Base scale fits the viewport, then we apply the user zoom
    const baseScale = Math.min(scaleX, scaleY, 0.55);
    return baseScale * (zoom / 100);
  }, [layout.aspectRatio, zoom]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 h-14 border-b border-border flex items-center justify-between px-4 bg-panel-bg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Video size={18} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground">Chat Video Creator</h1>
            <p className="text-[10px] text-muted-foreground">Design cinematic chat videos</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-1 px-3">
            <span className="text-xs text-muted-foreground w-12">{zoom}%</span>
            <Slider
              value={[zoom]}
              onValueChange={([v]) => setZoom(v)}
              min={25}
              max={200}
              step={5}
              className="w-24"
            />
          </div>

          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={toggleTheme}>
            {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          </Button>

          <div className="text-xs text-muted-foreground border-l border-border pl-4">
            {layout.aspectRatio.width} × {layout.aspectRatio.height}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Content & Creation (Scenes, Chars, Add) */}
        <div className="w-[420px] flex-shrink-0 border-r border-border bg-panel-bg">
          <Tabs defaultValue="scenes" className="h-full flex flex-col">
            <TabsList className="flex-shrink-0 w-full justify-start rounded-none border-b border-border bg-transparent h-10 p-0">
              <TabsTrigger
                value="scenes"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full px-4 text-xs"
              >
                <Video size={14} className="mr-1.5" />
                Scenes
              </TabsTrigger>
              <TabsTrigger
                value="characters"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full px-4 text-xs"
              >
                <Users size={14} className="mr-1.5" />
                Characters
              </TabsTrigger>
              <TabsTrigger
                value="create"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full px-4 text-xs"
              >
                <Plus size={14} className="mr-1.5" />
                Add
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <TabsContent value="scenes" className="mt-0 space-y-6 p-4">
                <SceneTimeline />
              </TabsContent>

              <TabsContent value="characters" className="mt-0 p-4">
                <CharacterManager />
              </TabsContent>

              <TabsContent value="create" className="mt-0 h-[calc(100vh-200px)] p-4">
                <CreatorPanel />
              </TabsContent>
            </ScrollArea>

            {/* Playback Controls fixed at bottom of left panel for easy access */}
            <div className="p-4 border-t border-border bg-background/50 backdrop-blur-sm">
              <PlaybackControls />
            </div>
          </Tabs>
        </div>

        {/* Center - Canvas Preview */}
        <div className="flex-1 flex items-center justify-center bg-background p-8 overflow-hidden relative">
          <div
            className="relative shadow-2xl transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${previewScale})`,
              transformOrigin: 'center center',
            }}
          >
            <ChatCanvas scale={1} />
          </div>
        </div>

        {/* Right Panel - Page, Chat, Colors, Advanced */}
        <div className="w-[380px] flex-shrink-0 border-l border-border bg-panel-bg">
          <Tabs defaultValue="page" className="h-full flex flex-col">
            <TabsList className="flex-shrink-0 w-full justify-start rounded-none border-b border-border bg-transparent h-10 p-0">
              <TabsTrigger
                value="page"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full flex-1 text-xs"
              >
                <LayoutIcon size={14} className="mr-1.5" />
                Page
              </TabsTrigger>
              <TabsTrigger
                value="chat"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full flex-1 text-xs"
              >
                <Type size={14} className="mr-1.5" />
                Chat
              </TabsTrigger>
              <TabsTrigger
                value="color"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full flex-1 text-xs"
              >
                <Palette size={14} className="mr-1.5" />
                Colors
              </TabsTrigger>
              <TabsTrigger
                value="advanced"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent h-full flex-1 text-xs"
              >
                <Settings2 size={14} className="mr-1.5" />
                Advanced
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="flex-1">
              <div className="p-4">
                <TabsContent value="page" className="mt-0">
                  <PageSettings />
                </TabsContent>

                <TabsContent value="chat" className="mt-0">
                  <ChatSettings />
                </TabsContent>

                <TabsContent value="color" className="mt-0 space-y-6">
                  <ThemePresets />
                  <Separator />
                  <ColorSettings />
                </TabsContent>

                <TabsContent value="advanced" className="mt-0">
                  <AdvancedSettings />
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
