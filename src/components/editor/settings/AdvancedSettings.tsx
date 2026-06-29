import { useEditorStore, useAnimationSettings, useSoundSettings } from '@/store/editorStore';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';

export function AdvancedSettings() {
    const playback = useEditorStore((s) => s.playback);
    const animation = useAnimationSettings();
    const sound = useSoundSettings();
    const setPlaybackSpeed = useEditorStore((s) => s.setPlaybackSpeed);
    const updateAnimation = useEditorStore((s) => s.updateAnimation);
    const updateSound = useEditorStore((s) => s.updateSound);
    const updateText = useEditorStore((s) => s.updateText);

    return (
        <div className="space-y-6">
            {/* Animation */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Animation</h4>

                <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30">
                    <Label className="text-xs cursor-pointer">Typing Indicator</Label>
                    <Switch checked={animation.typingIndicatorEnabled} onCheckedChange={(c) => updateAnimation({ typingIndicatorEnabled: c })} />
                </div>

                <div className="control-group">
                    <Label className="control-label mb-2 block">Entry Animation</Label>
                    <div className="grid grid-cols-4 gap-1">
                        {(['none', 'fade', 'slide', 'scale'] as const).map((a) => (
                            <button key={a}
                                onClick={() => updateAnimation({ defaultEntryAnimation: a })}
                                className={`px-2 py-1.5 text-[11px] rounded border ${animation.defaultEntryAnimation === a ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground'} hover:bg-muted/50 transition-colors`}>
                                {a === 'none' ? 'None' : a.charAt(0).toUpperCase() + a.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Duration</Label>
                        <span className="text-xs text-muted-foreground">{animation.animationDuration}ms</span>
                    </div>
                    <Slider value={[animation.animationDuration]} onValueChange={([v]) => updateAnimation({ animationDuration: v })} min={100} max={1000} step={50} />
                </div>
            </div>

            <Separator />

            {/* Sound */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Sound</h4>

                <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30">
                    <Label className="text-xs cursor-pointer">Enabled</Label>
                    <Switch checked={sound.enabled} onCheckedChange={(c) => updateSound({ enabled: c })} />
                </div>

                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Volume</Label>
                        <span className="text-xs text-muted-foreground">{Math.round(sound.volume * 100)}%</span>
                    </div>
                    <Slider value={[sound.volume]} onValueChange={([v]) => updateSound({ volume: v })} min={0} max={1} step={0.05} />
                </div>
            </div>

            <Separator />

            {/* Playback */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Playback</h4>

                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Speed</Label>
                        <span className="text-xs text-muted-foreground">{playback.playbackSpeed}x</span>
                    </div>
                    <Slider value={[playback.playbackSpeed * 10]} onValueChange={([v]) => setPlaybackSpeed(v / 10)} min={5} max={30} step={1} />
                </div>
            </div>

            <Separator />

            {/* Reset */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Reset</h4>
                <p className="text-[11px] text-muted-foreground">Restore all settings to their default values.</p>
                <button
                    onClick={() => {
                        updateAnimation({ defaultEntryAnimation: 'slide', animationDuration: 300, typingIndicatorEnabled: true });
                        updateSound({ enabled: true, volume: 0.5 });
                        setPlaybackSpeed(1);
                        updateText({ fontFamily: 'Geist Sans', messageFontSize: 16, nameFontSize: 13, timestampFontSize: 11, lineHeight: 1.4, emojiScale: 1.2, maxUsernameLength: 15, namePosition: 'above' });
                    }}
                    className="w-full px-3 py-2 text-xs rounded-md border border-border bg-card text-muted-foreground hover:bg-muted/50 transition-colors"
                >
                    Reset to Defaults
                </button>
            </div>
        </div>
    );
}
