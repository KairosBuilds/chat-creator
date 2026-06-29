import { useRef, useCallback, useState } from 'react';
import { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource } from 'mediabunny';
import { toCanvas } from 'html-to-image';
import type { TimelineEvent, SoundSettings } from '@/types/chat';

interface VideoRecorderState {
  status: 'idle' | 'recording' | 'done';
  progress: number;
}

function estimateBitrate(width: number, height: number, frameRate = 30) {
  const bitrate = width * height * frameRate * 4 * 0.07 * 0.75;
  const rounding = bitrate < 1_000_000 ? 1000 : 1_000_000;
  return Math.round(bitrate / rounding) * rounding;
}

async function loadSound(ctx: AudioContext, path: string): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(path);
    const buf = await res.arrayBuffer();
    return await ctx.decodeAudioData(buf);
  } catch {
    return null;
  }
}

async function generateAudio(
  events: TimelineEvent[],
  soundSettings: SoundSettings,
  totalDurationMs: number,
): Promise<AudioBuffer | null> {
  if (!soundSettings.enabled) return null;

  const tempCtx = new AudioContext();

  const [typingBuf, sendBuf, reactionBuf] = await Promise.all([
    loadSound(tempCtx, soundSettings.typingSound),
    loadSound(tempCtx, soundSettings.sendSound),
    loadSound(tempCtx, soundSettings.reactionSound),
  ]);

  tempCtx.close();

  if (!typingBuf && !sendBuf && !reactionBuf) return null;

  const paddedDurationSec = totalDurationMs / 1000 + 5;
  const sampleRate = 48000;
  const length = Math.ceil(paddedDurationSec * sampleRate);

  const offlineCtx = new OfflineAudioContext(2, length, sampleRate);

  for (const event of events) {
    let soundBuf: AudioBuffer | null = null;
    if (event.type === 'typing') soundBuf = typingBuf;
    else if (event.type === 'message') soundBuf = sendBuf;
    else if (event.type === 'reaction') soundBuf = reactionBuf;

    if (!soundBuf) continue;

    const source = offlineCtx.createBufferSource();
    source.buffer = soundBuf;
    const gain = offlineCtx.createGain();
    gain.gain.value = soundSettings.volume;
    source.connect(gain);
    gain.connect(offlineCtx.destination);
    source.start(event.startTime / 1000);
  }

  return offlineCtx.startRendering();
}

export function useVideoRecorder() {
  const abortRef = useRef(false);
  const [state, setState] = useState<VideoRecorderState>({ status: 'idle', progress: 0 });

  const run = useCallback(async (
    element: HTMLElement,
    width: number,
    height: number,
    durationMs: number,
    seek: (t: number) => void,
    fps: number,
    events: TimelineEvent[],
    soundSettings: SoundSettings,
  ) => {
    abortRef.current = false;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
      target: new BufferTarget(),
    });

    const videoSource = new CanvasSource(canvas, {
      codec: 'avc',
      bitrate: estimateBitrate(width, height, fps),
      keyFrameInterval: 1,
    });
    output.addVideoTrack(videoSource, { frameRate: fps });

    let audioSource: AudioBufferSource | null = null;
    if (soundSettings.enabled) {
      audioSource = new AudioBufferSource({ codec: 'aac', bitrate: 128000 });
      output.addAudioTrack(audioSource);
    }

    await output.start();
    setState({ status: 'recording', progress: 0 });

    const totalFrames = Math.ceil((durationMs / 1000) * fps);
    const frameDurationSec = 1 / fps;

    for (let frame = 0; frame < totalFrames; frame++) {
      if (abortRef.current) break;

      const timeMs = frame * frameDurationSec * 1000;
      seek(Math.min(timeMs, durationMs));

      await new Promise(r => requestAnimationFrame(r));
      await new Promise(r => setTimeout(r, 16));

      if (abortRef.current) break;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      try {
        const captured = await toCanvas(element, {
          width,
          height,
          canvasWidth: width,
          canvasHeight: height,
          pixelRatio: 1,
          cacheBust: true,
          backgroundColor: '#000000',
          style: {
            position: 'absolute',
            left: '0',
            top: '0',
            opacity: '1',
            visibility: 'visible',
            zIndex: '1',
          },
        });

        if (abortRef.current) {
          captured.remove();
          break;
        }

        ctx.drawImage(captured, 0, 0);
        captured.remove();
      } catch {
        ctx.fillStyle = `hsl(${(frame * 37) % 360}, 100%, 50%)`;
        ctx.fillRect(100, 100, width - 200, height - 200);
      }

      await videoSource.add(frame * frameDurationSec, frameDurationSec);

      setState({ status: 'recording', progress: (frame + 1) / totalFrames });
    }

    if (audioSource) {
      const audioBuf = await generateAudio(events, soundSettings, durationMs);
      if (audioBuf) {
        await audioSource.add(audioBuf);
      }
    }

    videoSource.close();
    audioSource?.close();

    await output.finalize();

    const blob = new Blob([output.target.buffer!], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chat-recording.mp4';
    a.click();
    URL.revokeObjectURL(url);

    setState({ status: 'done', progress: 1 });
  }, []);

  const cancel = useCallback(() => {
    abortRef.current = true;
  }, []);

  return { run, cancel, state };
}
