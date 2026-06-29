import { useRef, useCallback } from 'react';
import { useEditorStore, useLayout, useBackground } from '@/store/editorStore';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ColorPicker } from '@/components/ui/color-picker';
import { Button } from '@/components/ui/button';
import { Smartphone, Monitor, Layout, Upload, Trash2, Camera } from 'lucide-react';
import type { AspectRatioPreset } from '@/types/chat';

const gradientDirections = [
    { value: 'to bottom', label: 'Top to Bottom' },
    { value: 'to top', label: 'Bottom to Top' },
    { value: 'to right', label: 'Left to Right' },
    { value: 'to left', label: 'Right to Left' },
    { value: 'to bottom right', label: 'Diagonal ↘' },
    { value: 'to bottom left', label: 'Diagonal ↙' },
];

const imageFitOptions = [
    { value: 'cover', label: 'Cover' },
    { value: 'contain', label: 'Contain' },
];

export function PageSettings() {
    const layout = useLayout();
    const background = useBackground();
    const groupInfo = useEditorStore((s) => s.groupInfo);
    const visibility = useEditorStore((s) => s.visibility);
    const updateLayout = useEditorStore((s) => s.updateLayout);
    const updateGroupInfo = useEditorStore((s) => s.updateGroupInfo);
    const updateBackground = useEditorStore((s) => s.updateBackground);
    const updateVisibility = useEditorStore((s) => s.updateVisibility);
    const updateColors = useEditorStore((s) => s.updateColors);
    const colors = useEditorStore((s) => s.colors);
    const bgImageInputRef = useRef<HTMLInputElement>(null);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const handleBgImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            updateBackground({ image: reader.result as string, type: 'image' });
        };
        reader.readAsDataURL(file);
    }, [updateBackground]);

    const handleRemoveBgImage = useCallback(() => {
        updateBackground({ image: null, type: 'solid' });
    }, [updateBackground]);

    const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            updateGroupInfo({ photo: reader.result as string });
        };
        reader.readAsDataURL(file);
    }, [updateGroupInfo]);

    const handleRemovePhoto = useCallback(() => {
        updateGroupInfo({ photo: null });
        if (photoInputRef.current) photoInputRef.current.value = '';
    }, [updateGroupInfo]);

    const setAspectRatio = (preset: AspectRatioPreset, width?: number, height?: number) => {
        let w = width;
        let h = height;
        if (preset !== 'custom') {
            switch (preset) {
                case '9:16': w = 1080; h = 1920; break;
                case '16:9': w = 1920; h = 1080; break;
                case '1:1': w = 1080; h = 1080; break;
            }
        }
        updateLayout({ aspectRatio: { preset, width: w || 1080, height: h || 1920 } });
    };

    return (
        <div className="space-y-6">
            {/* Canvas Format */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Canvas Format</h4>
                <div className="control-group">
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { preset: '9:16' as const, icon: Smartphone, label: 'Portrait', sub: '9:16' },
                            { preset: '16:9' as const, icon: Monitor, label: 'Landscape', sub: '16:9' },
                            { preset: '1:1' as const, icon: Layout, label: 'Square', sub: '1:1' },
                        ].map(({ preset, icon: Icon, label, sub }) => (
                            <button
                                key={preset}
                                onClick={() => setAspectRatio(preset)}
                                className={`flex flex-col items-center justify-center p-3 rounded-md border ${layout.aspectRatio.preset === preset ? 'border-primary bg-primary/5' : 'border-border bg-card'} hover:bg-muted/50 transition-colors`}
                            >
                                <Icon size={20} className="mb-2 opacity-80" />
                                <span className="text-[10px] font-medium">{label}</span>
                                <span className="text-[9px] text-muted-foreground">{sub}</span>
                            </button>
                        ))}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">Width</Label>
                            <Input type="number" value={layout.aspectRatio.width}
                                onChange={(e) => setAspectRatio('custom', parseInt(e.target.value) || 1080, layout.aspectRatio.height)}
                                className="h-8 bg-input border-border" />
                        </div>
                        <div className="space-y-1">
                            <Label className="text-[10px] text-muted-foreground">Height</Label>
                            <Input type="number" value={layout.aspectRatio.height}
                                onChange={(e) => setAspectRatio('custom', layout.aspectRatio.width, parseInt(e.target.value) || 1920)}
                                className="h-8 bg-input border-border" />
                        </div>
                    </div>
                </div>
            </div>

            <Separator />

            {/* Header */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Header</h4>

                <div className="flex items-center justify-between p-2 rounded-md hover:bg-muted/30">
                    <Label className="text-xs cursor-pointer">Show Header</Label>
                    <Switch checked={visibility.showHeader} onCheckedChange={(c) => updateVisibility({ showHeader: c })} />
                </div>

                <div className="space-y-3">
                    <div className="control-group">
                        <Label className="control-label">Group Name</Label>
                        <input type="text" value={groupInfo.name}
                            onChange={(e) => updateGroupInfo({ name: e.target.value })}
                            className="w-full h-9 px-3 rounded-md text-sm bg-input border border-border text-foreground mt-1" />
                    </div>
                    <div className="control-group">
                        <Label className="control-label">Group Photo</Label>
                        <div className="flex items-center gap-2 mt-1">
                            {groupInfo.photo ? (
                                <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 border border-border">
                                    <img src={groupInfo.photo} alt="" className="w-full h-full object-cover" />
                                </div>
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                                    <Camera size={16} className="text-muted-foreground" />
                                </div>
                            )}
                            <Button variant="outline" size="sm" onClick={() => photoInputRef.current?.click()} className="h-8 text-xs">
                                <Upload size={12} className="mr-1" /> Upload
                            </Button>
                            {groupInfo.photo && (
                                <Button variant="ghost" size="icon" onClick={handleRemovePhoto} className="h-8 w-8">
                                    <Trash2 size={14} />
                                </Button>
                            )}
                            <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Title Size</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.headerTitleFontSize}px</span>
                        </div>
                        <Slider value={[layout.headerTitleFontSize]} onValueChange={([v]) => updateLayout({ headerTitleFontSize: v })} min={12} max={32} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Avatar Size</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.headerAvatarSize}px</span>
                        </div>
                        <Slider value={[layout.headerAvatarSize]} onValueChange={([v]) => updateLayout({ headerAvatarSize: v })} min={20} max={80} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Height</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.headerHeight}px</span>
                        </div>
                        <Slider value={[layout.headerHeight]} onValueChange={([v]) => updateLayout({ headerHeight: v })} min={48} max={120} step={1} />
                    </div>
                    <div className="control-group">
                        <Label className="control-label text-[10px] block mb-2">Color</Label>
                        <ColorPicker color={colors.headerColor} onChange={(c) => updateColors({ headerColor: c })} />
                    </div>
                </div>
            </div>

            <Separator />

            {/* Background */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Background</h4>

                <Select value={background.type} onValueChange={(v: 'solid' | 'gradient' | 'image') => updateBackground({ type: v })}>
                    <SelectTrigger className="w-full bg-input border-border">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="solid">Solid Color</SelectItem>
                        <SelectItem value="gradient">Gradient</SelectItem>
                        <SelectItem value="image">Image</SelectItem>
                    </SelectContent>
                </Select>

                {background.type === 'solid' && (
                    <ColorPicker label="Fill Color" color={background.solidColor} onChange={(c) => updateBackground({ solidColor: c })} />
                )}

                {background.type === 'gradient' && (
                    <div className="space-y-3">
                        <Select value={background.gradientDirection} onValueChange={(v) => updateBackground({ gradientDirection: v })}>
                            <SelectTrigger className="w-full bg-input border-border">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {gradientDirections.map((d) => (
                                    <SelectItem key={d.value} value={d.value}>{d.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="grid grid-cols-2 gap-4">
                            <ColorPicker label="From" color={background.gradientPrimaryColor} onChange={(c) => updateBackground({ gradientPrimaryColor: c })} />
                            <ColorPicker label="To" color={background.gradientSecondaryColor} onChange={(c) => updateBackground({ gradientSecondaryColor: c })} />
                        </div>
                    </div>
                )}

                {background.type === 'image' && (
                    <div className="space-y-3">
                        <input ref={bgImageInputRef} type="file" accept="image/*" onChange={handleBgImageUpload} className="hidden" />
                        {background.image ? (
                            <div className="space-y-3">
                                <div className="w-full h-24 rounded-md border border-border bg-cover bg-center relative overflow-hidden group"
                                    style={{ backgroundImage: `url(${background.image})` }}>
                                    <button onClick={handleRemoveBgImage}
                                        className="absolute top-2 right-2 h-7 w-7 bg-destructive text-destructive-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] text-muted-foreground">Fit</Label>
                                        <Select value={background.imageFit} onValueChange={(v: 'cover' | 'contain') => updateBackground({ imageFit: v })}>
                                            <SelectTrigger className="w-full h-8 bg-input border-border"><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                {imageFitOptions.map((o) => (
                                                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between">
                                            <Label className="text-[10px] text-muted-foreground">Opacity</Label>
                                            <span className="text-[10px] text-muted-foreground">{Math.round(background.imageOpacity * 100)}%</span>
                                        </div>
                                        <Slider value={[background.imageOpacity]} onValueChange={([v]) => updateBackground({ imageOpacity: v })} min={0} max={1} step={0.05} />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex justify-between">
                                        <Label className="text-[10px] text-muted-foreground">Blur</Label>
                                        <span className="text-[10px] text-muted-foreground">{background.blurAmount}px</span>
                                    </div>
                                    <Slider value={[background.blurAmount]} onValueChange={([v]) => updateBackground({ blurAmount: v })} min={0} max={30} step={1} />
                                </div>
                            </div>
                        ) : (
                            <div onClick={() => bgImageInputRef.current?.click()}
                                className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                <span className="text-xs text-muted-foreground">Upload Background Image</span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <Separator />

            {/* Layout */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Layout</h4>
                <div className="grid grid-cols-2 gap-4">
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Padding</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.padding}px</span>
                        </div>
                        <Slider value={[layout.padding]} onValueChange={([v]) => updateLayout({ padding: v })} min={0} max={60} step={1} />
                    </div>
                    <div className="control-group">
                        <div className="flex items-center justify-between mb-2">
                            <Label className="control-label text-[10px]">Safe Margins</Label>
                            <span className="text-[10px] text-muted-foreground">{layout.safeMargins}px</span>
                        </div>
                        <Slider value={[layout.safeMargins]} onValueChange={([v]) => updateLayout({ safeMargins: v })} min={0} max={80} step={1} />
                    </div>
                </div>
                <div className="control-group">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="control-label">Max Visible Messages</Label>
                        <span className="text-xs text-muted-foreground">{layout.maxVisibleMessages}</span>
                    </div>
                    <Slider value={[layout.maxVisibleMessages]} onValueChange={([v]) => updateLayout({ maxVisibleMessages: v })} min={1} max={20} step={1} />
                </div>
            </div>
        </div>
    );
}
