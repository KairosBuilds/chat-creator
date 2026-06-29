import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/store/editorStore';

export function usePlaybackEngine() {
    const isPlaying = useEditorStore((s) => s.playback.isPlaying);
    const playbackSpeed = useEditorStore((s) => s.playback.playbackSpeed);
    const tick = useEditorStore((s) => s.tick);

    const animationFrameRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);

    useEffect(() => {
        if (!isPlaying) {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
                animationFrameRef.current = null;
            }
            lastTimeRef.current = 0;
            return;
        }

        const loop = (timestamp: number) => {
            if (!lastTimeRef.current) {
                lastTimeRef.current = timestamp;
            }

            const deltaTime = (timestamp - lastTimeRef.current) * playbackSpeed;
            lastTimeRef.current = timestamp;

            tick(deltaTime);

            animationFrameRef.current = requestAnimationFrame(loop);
        };

        animationFrameRef.current = requestAnimationFrame(loop);

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [isPlaying, playbackSpeed, tick]);
}
