import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditorStore } from '@/store/editorStore';
import { usePlaybackEngine } from '@/hooks/usePlaybackEngine';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Monitor,
  Gauge,
} from 'lucide-react';

export function PlaybackControls() {
  const navigate = useNavigate();
  usePlaybackEngine();

  // Store selectors
  const playback = useEditorStore((s) => s.playback);
  const play = useEditorStore((s) => s.play);
  const pause = useEditorStore((s) => s.pause);
  const stop = useEditorStore((s) => s.stop);
  const seek = useEditorStore((s) => s.seek);
  const setPlaybackSpeed = useEditorStore((s) => s.setPlaybackSpeed);

  const handlePlay = useCallback(() => {
    if (playback.currentTime >= playback.duration) {
      seek(0);
    }
    play();
  }, [playback.currentTime, playback.duration, seek, play]);

  const handleFullscreen = useCallback(() => {
    navigate('/record');
  }, [navigate]);

  const progressPercentage = playback.duration > 0
    ? (playback.currentTime / playback.duration) * 100
    : 0;

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Play size={14} className="text-primary" />
          Playback
        </h3>
        <span className="text-xs text-muted-foreground font-mono">
          {formatTime(playback.currentTime)} / {formatTime(playback.duration)}
        </span>
      </div>

      {/* Progress bar (Scrubber) */}
      <div
        className="relative h-4 bg-muted/50 rounded-full cursor-pointer group flex items-center"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const pct = x / rect.width;
          seek(pct * playback.duration);
        }}
      >
        <div className="absolute inset-x-0 h-1.5 bg-muted rounded-full group-hover:h-2 transition-all overflow-hidden">
          <div
            className="absolute inset-y-0 left-0 bg-primary transition-all duration-75"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        {/* Scrubber Knob */}
        <div
          className="absolute h-3 w-3 bg-foreground rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{ left: `${progressPercentage}%`, transform: 'translateX(-50%)' }}
        />
      </div>


      {/* Transport controls */}
      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={() => seek(0)}
          className="h-9 w-9"
          title="Restart"
        >
          <RotateCcw size={16} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={stop}
          className="h-9 w-9"
          title="Stop"
        >
          <Square size={16} />
        </Button>
        <Button
          variant="default"
          size="icon"
          onClick={playback.isPlaying ? pause : handlePlay}
          className="h-12 w-12"
          title={playback.isPlaying ? 'Pause' : 'Play'}
        >
          {playback.isPlaying ? (
            <Pause size={20} />
          ) : (
            <Play size={20} className="ml-0.5" />
          )}
        </Button>
        {/* Rewind/FF maybe later */}
      </div>

      {/* Speed control */}
      <div className="control-group">
        <div className="flex items-center justify-between mb-2">
          <Label className="control-label flex items-center gap-1">
            <Gauge size={12} />
            Speed
          </Label>
          <span className="text-xs text-muted-foreground">{playback.playbackSpeed}x</span>
        </div>
        <Slider
          value={[playback.playbackSpeed * 10]}
          onValueChange={([value]) => setPlaybackSpeed(value / 10)}
          min={5}
          max={30}
          step={1}
          className="w-full"
        />
      </div>

      {/* Fullscreen Record Button */}
      <Button
        variant="default"
        className="w-full h-10"
        onClick={handleFullscreen}
      >
        <Monitor size={16} className="mr-2" />
        Open Record Mode
      </Button>
    </div>
  );
}
