import { useRef, useCallback } from 'react';
import { useEditorStore, useColorSettings, useBackground } from '@/store/editorStore';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { Separator } from '@/components/ui/separator';
import { Upload, Trash2 } from 'lucide-react';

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

export function ColorSettings() {
    const colors = useColorSettings();
    const background = useBackground();
    const avatar = useEditorStore((s) => s.avatar);
    const updateColors = useEditorStore((s) => s.updateColors);
    const updateBackground = useEditorStore((s) => s.updateBackground);
    const updateAvatarConfig = useEditorStore((s) => s.updateAvatarConfig);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            updateBackground({ image: base64, type: 'image' });
        };
        reader.readAsDataURL(file);
    }, [updateBackground]);

    const handleRemoveImage = useCallback(() => {
        updateBackground({ image: null, type: 'solid' });
    }, [updateBackground]);

    return (
        <div className="space-y-6">
            {/* Messages */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Messages</h4>
                <div className="grid grid-cols-2 gap-4">
                    <ColorPicker
                        label="Left Bubble"
                        color={colors.leftBubbleColor}
                        onChange={(c) => updateColors({ leftBubbleColor: c })}
                    />
                    <ColorPicker
                        label="Left Text"
                        color={colors.leftTextColor}
                        onChange={(c) => updateColors({ leftTextColor: c })}
                    />
                    <ColorPicker
                        label="Right Bubble"
                        color={colors.rightBubbleColor}
                        onChange={(c) => updateColors({ rightBubbleColor: c })}
                    />
                    <ColorPicker
                        label="Right Text"
                        color={colors.rightTextColor}
                        onChange={(c) => updateColors({ rightTextColor: c })}
                    />
                </div>
            </div>

            <Separator />

            {/* Interface */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Interface</h4>
                <div className="grid grid-cols-2 gap-4">
                    <ColorPicker
                        label="Header Color"
                        color={colors.headerColor}
                        onChange={(c) => updateColors({ headerColor: c })}
                    />
                    <ColorPicker
                        label="Reactions"
                        color={colors.reactionColor}
                        onChange={(c) => updateColors({ reactionColor: c })}
                    />
                    <ColorPicker
                        label="Avatar Border"
                        color={avatar.borderColor}
                        onChange={(c) => updateAvatarConfig({ borderColor: c })}
                    />
                </div>
            </div>

            <Separator />

            {/* Background */}
            <div className="space-y-4">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Background</h4>

                <Select
                    value={background.type}
                    onValueChange={(value: 'solid' | 'gradient' | 'image') => updateBackground({ type: value })}
                >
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
                    <ColorPicker
                        label="Fill Color"
                        color={background.solidColor}
                        onChange={(c) => updateBackground({ solidColor: c })}
                    />
                )}

                {background.type === 'gradient' && (
                    <div className="space-y-3">
                        <Select
                            value={background.gradientDirection}
                            onValueChange={(value) => updateBackground({ gradientDirection: value })}
                        >
                            <SelectTrigger className="w-full bg-input border-border">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {gradientDirections.map((dir) => (
                                    <SelectItem key={dir.value} value={dir.value}>
                                        {dir.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <div className="grid grid-cols-2 gap-4">
                            <ColorPicker
                                label="From"
                                color={background.gradientPrimaryColor}
                                onChange={(c) => updateBackground({ gradientPrimaryColor: c })}
                            />
                            <ColorPicker
                                label="To"
                                color={background.gradientSecondaryColor}
                                onChange={(c) => updateBackground({ gradientSecondaryColor: c })}
                            />
                        </div>
                    </div>
                )}

                {background.type === 'image' && (
                    <div className="space-y-3">
                        <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />

                        {background.image ? (
                            <div className="space-y-3">
                                <div
                                    className="w-full h-24 rounded-md border border-border bg-cover bg-center relative overflow-hidden group"
                                    style={{ backgroundImage: `url(${background.image})` }}
                                >
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={handleRemoveImage}
                                    >
                                        <Trash2 size={14} />
                                    </Button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-[10px] text-muted-foreground">Fit</Label>
                                        <Select
                                            value={background.imageFit}
                                            onValueChange={(value: 'cover' | 'contain') => updateBackground({ imageFit: value })}
                                        >
                                            <SelectTrigger className="w-full h-8 bg-input border-border">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {imageFitOptions.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between">
                                            <Label className="text-[10px] text-muted-foreground">Opacity</Label>
                                            <span className="text-[10px] text-muted-foreground">{Math.round(background.imageOpacity * 100)}%</span>
                                        </div>
                                        <Slider
                                            value={[background.imageOpacity]}
                                            onValueChange={([value]) => updateBackground({ imageOpacity: value })}
                                            min={0}
                                            max={1}
                                            step={0.05}
                                            className="h-8"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <div className="flex justify-between">
                                        <Label className="text-[10px] text-muted-foreground">Blur</Label>
                                        <span className="text-[10px] text-muted-foreground">{background.blurAmount}px</span>
                                    </div>
                                    <Slider
                                        value={[background.blurAmount]}
                                        onValueChange={([value]) => updateBackground({ blurAmount: value })}
                                        min={0}
                                        max={30}
                                        step={1}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div
                                onClick={() => imageInputRef.current?.click()}
                                className="border-2 border-dashed border-border rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                            >
                                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                                <span className="text-xs text-muted-foreground">Upload Background Image</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
