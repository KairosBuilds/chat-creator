import { useEffect, useCallback, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditorStore, usePlayback } from '@/store/editorStore';
import { usePlaybackEngine } from '@/hooks/usePlaybackEngine';
import { useVideoRecorder } from '@/hooks/useVideoRecorder';
import { ChatCanvas } from '@/components/canvas';
import { Button } from '@/components/ui/button';

import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Settings2, Video, Square } from 'lucide-react';

type ResolutionPreset = {
  label: string;
  width: number;
  height: number;
};

const RESOLUTION_PRESETS: ResolutionPreset[] = [
  { label: '4K (3840×2160)', width: 3840, height: 2160 },
  { label: '1080p (1920×1080)', width: 1920, height: 1080 },
  { label: '720p (1280×720)', width: 1280, height: 720 },
  { label: '9:16 Vertical (1080×1920)', width: 1080, height: 1920 },
  { label: '1:1 Square (1080×1080)', width: 1080, height: 1080 },
];

export default function RecordPage() {
  const navigate = useNavigate();
  const playback = usePlayback();
  usePlaybackEngine();

  const stop = useEditorStore((s) => s.stop);
  const seek = useEditorStore((s) => s.seek);
  const events = useEditorStore((s) => s.events);
  const soundSettings = useEditorStore((s) => s.sound);

  const [showSettings, setShowSettings] = useState(false);
  const [selectedResolution, setSelectedResolution] = useState<string>('4K (3840×2160)');
  const [zoom, setZoom] = useState(100);

  const videoRecorder = useVideoRecorder();
  const captureRef = useRef<HTMLDivElement>(null);

  // Keep seekRef in sync with the latest seek function without mutating during render
  const seekRef = useRef(seek);
  useEffect(() => {
    seekRef.current = seek;
  }, [seek]);

  useEffect(() => {
    stop();
    return () => {
      stop();
    };
  }, [stop]);

  const handleClose = useCallback(() => {
    stop();
    navigate('/');
  }, [stop, navigate]);

  const currentResolution = useMemo(() => {
    return RESOLUTION_PRESETS.find(p => p.label === selectedResolution) || RESOLUTION_PRESETS[0];
  }, [selectedResolution]);

  const handleExportVideo = useCallback(async () => {
    if (videoRecorder.state.status === 'recording') {
      videoRecorder.cancel();
      return;
    }

    if (!captureRef.current) return;

    stop();
    setShowSettings(false);

    const { width, height } = currentResolution;
    const fps = 30;

    await videoRecorder.run(
      captureRef.current,
      width,
      height,
      playback.duration,
      (t) => seekRef.current(t),
      fps,
      events,
      soundSettings,
    );
  }, [currentResolution, playback.duration, stop, videoRecorder, events, soundSettings]);

  const calculateFullscreenDimensions = useCallback(() => {
    const { width, height } = currentResolution;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;

    const scaleX = screenWidth / width;
    const scaleY = screenHeight / height;
    const baseScale = Math.min(scaleX, scaleY);

    const finalScale = baseScale * (zoom / 100);

    return {
      width: width * finalScale,
      height: height * finalScale,
      scale: finalScale,
      targetWidth: width,
      targetHeight: height,
    };
  }, [currentResolution, zoom]);

  const dimensions = calculateFullscreenDimensions();
  const isExporting = videoRecorder.state.status === 'recording';

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50 overflow-hidden">
      {/* Hidden full-resolution capture canvas for video export */}
      <div
        ref={captureRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: currentResolution.width,
          height: currentResolution.height,
          pointerEvents: 'none',
          visibility: 'hidden',
        }}
      >
        <ChatCanvas scale={1} canvasWidth={currentResolution.width} canvasHeight={currentResolution.height} />
      </div>

      {/* Visible canvas preview */}
      <div
        style={{
          width: dimensions.width,
          height: dimensions.height,
        }}
        className="flex items-center justify-center"
      >
        <ChatCanvas scale={dimensions.scale} canvasWidth={dimensions.targetWidth} canvasHeight={dimensions.targetHeight} />
      </div>

      {/* Settings panel */}
      {!isExporting && (
        <div className="fixed top-16 right-4 w-72 bg-background/95 backdrop-blur border border-border rounded-lg p-4 z-50 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recording Settings</h3>
            <span className="text-xs text-muted-foreground font-mono">
              {Math.floor(playback.currentTime / 1000)}s / {Math.floor(playback.duration / 1000)}s
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Resolution Preset</label>
            <Select value={selectedResolution} onValueChange={setSelectedResolution}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESOLUTION_PRESETS.map(preset => (
                  <SelectItem key={preset.label} value={preset.label}>
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Preview Zoom</label>
              <span className="text-xs text-muted-foreground">{zoom}%</span>
            </div>
            <Slider
              value={[zoom]}
              onValueChange={([v]) => setZoom(v)}
              min={25}
              max={200}
              step={5}
              className="w-full"
            />
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Target: {currentResolution.width}×{currentResolution.height}
            </p>
          </div>
        </div>
      )}

      {/* Export progress */}
      {isExporting && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-80 bg-background/95 backdrop-blur border border-border rounded-lg p-4 z-50 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Exporting Video...</span>
              <span className="text-xs text-muted-foreground font-mono">
                {Math.round(videoRecorder.state.progress * 100)}%
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{ width: `${videoRecorder.state.progress * 100}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Rendering {currentResolution.width}×{currentResolution.height} at 30fps
            </p>
          </div>
        </div>
      )}

      {/* Done state */}
      {videoRecorder.state.status === 'done' && !isExporting && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-green-900/90 backdrop-blur border border-green-700 rounded-lg px-4 py-3 z-50 shadow-xl">
          <p className="text-sm text-green-200">Video exported successfully!</p>
        </div>
      )}

      {/* Controls overlay */}
      <div className="fixed top-4 right-4 flex items-center gap-2 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowSettings(!showSettings)}
          aria-label="Toggle settings"
          className={`h-10 w-10 ${showSettings ? 'bg-accent' : ''} text-white hover:bg-white/20`}
          disabled={isExporting}
        >
          <Settings2 size={18} />
        </Button>

        {/* Export Video button */}
        <Button
          variant={isExporting ? "destructive" : "outline"}
          onClick={handleExportVideo}
          disabled={videoRecorder.state.status === 'done'}
          className="h-10 px-3 gap-2 text-white bg-white/10 hover:bg-white/20 border-white/20 backdrop-blur"
        >
          {isExporting ? (
            <Square size={14} />
          ) : (
            <Video size={16} />
          )}
          {isExporting ? 'Cancel' : 'Export Video'}
        </Button>

        <Button
          variant="outline"
          size="icon"
          onClick={handleClose}
          aria-label="Close record mode"
          className="h-10 w-10 bg-background/80 backdrop-blur border-border"
        >
          <X size={18} />
        </Button>
      </div>
    </div>
  );
}
