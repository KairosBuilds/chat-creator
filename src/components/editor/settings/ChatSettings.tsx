import { useEditorStore, useTextSettings, useAvatarConfig, useLayout, useVisibilitySettings } from '@/store/editorStore';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Separator } from '@/components/ui/separator';
import { Circle, Square, RectangleHorizontal } from 'lucide-react';

const fontOptions = [
    'Geist Sans', 'Inter', 'SF Pro Text', 'Manrope', 'Plus Jakarta Sans',
    'Roboto', 'Open Sans', 'Nunito', 'Poppins', 'System Default',
];

export function ChatSettings() {
    const layout = useLayout();
    const text = useTextSettings();
    const avatar = useAvatarConfig();
    const visibility = useVisibilitySettings();
    const updateLayout = useEditorStore((s) => s.updateLayout);
    const updateText = useEditorStore((s) => s.updateText);
    const updateAvatarConfig = useEditorStore((s) => s.updateAvatarConfig);
    const updateVisibility = useEditorStore((s) => s.updateVisibility);

    return (
        <div className="space-y-6">
            {/* Bubbles */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bubbles</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Corner Radius</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.bubbleRadius}px</span>
                        </div>
                        <Slider value={[layout.bubbleRadius]} onValueChange={([v]) => updateLayout({ bubbleRadius: v })} min={0} max={40} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Max Width</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.maxBubbleWidth}%</span>
                        </div>
                        <Slider value={[layout.maxBubbleWidth]} onValueChange={([v]) => updateLayout({ maxBubbleWidth: v })} min={40} max={100} step={1} />
                    </div>
                </div>
                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Spacing</Label>
                        <span className="text-xs text-muted-foreground">{layout.messageSpacing}px</span>
                    </div>
                    <Slider value={[layout.messageSpacing]} onValueChange={([v]) => updateLayout({ messageSpacing: v })} min={0} max={40} step={1} />
                </div>
            </div>

            <Separator />

            {/* Text */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Text</h4>

                <div className="control-group">
                    <Label className="control-label">Font Family</Label>
                    <Select value={text.fontFamily} onValueChange={(v) => updateText({ fontFamily: v })}>
                        <SelectTrigger className="w-full mt-1 bg-input border-border">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {fontOptions.map((f) => (
                                <SelectItem key={f} value={f}>{f}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Message</Label>
                            <span className="text-[10px] text-muted-foreground">{text.messageFontSize}px</span>
                        </div>
                        <Slider value={[text.messageFontSize]} onValueChange={([v]) => updateText({ messageFontSize: v })} min={10} max={32} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Name</Label>
                            <span className="text-[10px] text-muted-foreground">{text.nameFontSize}px</span>
                        </div>
                        <Slider value={[text.nameFontSize]} onValueChange={([v]) => updateText({ nameFontSize: v })} min={8} max={24} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Timestamp</Label>
                            <span className="text-[10px] text-muted-foreground">{text.timestampFontSize}px</span>
                        </div>
                        <Slider value={[text.timestampFontSize]} onValueChange={([v]) => updateText({ timestampFontSize: v })} min={8} max={20} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Line Height</Label>
                            <span className="text-[10px] text-muted-foreground">{text.lineHeight}</span>
                        </div>
                        <Slider value={[text.lineHeight * 10]} onValueChange={([v]) => updateText({ lineHeight: v / 10 })} min={10} max={25} step={1} />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <Label className="control-label text-[10px] block mb-2">Name Position</Label>
                        <Select value={text.namePosition} onValueChange={(v: 'above' | 'inline') => updateText({ namePosition: v })}>
                            <SelectTrigger className="w-full bg-input border-border h-8">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="above">Above Bubble</SelectItem>
                                <SelectItem value="inline">Inline</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Emoji Scale</Label>
                            <span className="text-[10px] text-muted-foreground">{text.emojiScale}x</span>
                        </div>
                        <Slider value={[text.emojiScale * 10]} onValueChange={([v]) => updateText({ emojiScale: v / 10 })} min={8} max={20} step={1} />
                    </div>
                </div>
            </div>

            <Separator />

            {/* Avatars */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Avatars</h4>
                    <Switch checked={visibility.showAvatar} onCheckedChange={(c) => updateVisibility({ showAvatar: c })} />
                </div>

                <div className="control-group">
                    <Label className="control-label mb-2 block">Shape</Label>
                    <ToggleGroup type="single" value={avatar.shape}
                        onValueChange={(v: 'circle' | 'rounded' | 'square') => { if (v) updateAvatarConfig({ shape: v }); }}
                        className="w-full justify-between">
                        <ToggleGroupItem value="circle" className="flex-1 flex gap-2"><Circle size={14} /> Circle</ToggleGroupItem>
                        <ToggleGroupItem value="rounded" className="flex-1 flex gap-2"><RectangleHorizontal size={14} /> Rounded</ToggleGroupItem>
                        <ToggleGroupItem value="square" className="flex-1 flex gap-2"><Square size={14} /> Square</ToggleGroupItem>
                    </ToggleGroup>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Size</Label>
                            <span className="text-[10px] text-muted-foreground">{avatar.size}px</span>
                        </div>
                        <Slider value={[avatar.size]} onValueChange={([v]) => updateAvatarConfig({ size: v })} min={20} max={80} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Border</Label>
                            <span className="text-[10px] text-muted-foreground">{avatar.borderWidth}px</span>
                        </div>
                        <Slider value={[avatar.borderWidth]} onValueChange={([v]) => updateAvatarConfig({ borderWidth: v })} min={0} max={10} step={0.5} />
                    </div>
                </div>
            </div>

            <Separator />

            {/* Visibility */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Visibility</h4>
                {(['showUsername', 'showTimestamp', 'showReactions'] as const).map((key) => (
                    <div key={key} className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30">
                        <Label className="text-xs cursor-pointer">{key.replace('show', '')}</Label>
                        <Switch checked={visibility[key]} onCheckedChange={(c) => updateVisibility({ [key]: c })} />
                    </div>
                ))}
            </div>

            <Separator />

            {/* Constraints */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Constraints</h4>
                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Max Name Length</Label>
                        <span className="text-xs text-muted-foreground">{text.maxUsernameLength} chars</span>
                    </div>
                    <Slider value={[text.maxUsernameLength]} onValueChange={([v]) => updateText({ maxUsernameLength: v })} min={5} max={30} step={1} />
                </div>
            </div>
        </div>
    );
}
