import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ColorPickerProps {
    color: string;
    onChange: (color: string) => void;
    label?: string;
    className?: string;
}

// Simple utility to check if color is hex
const isHex = (color: string) => /^#([0-9A-F]{3}){1,2}$/i.test(color);

// Derive opacity (0-100) from a color string.
// Supports 9-char #RRGGBBAA hex; otherwise defaults to 100.
const deriveOpacity = (color: string): number => {
    if (color.length === 9) {
        const alpha = parseInt(color.slice(7), 16);
        return Math.round((alpha / 255) * 100);
    }
    return 100;
};

/**
 * Fully-controlled ColorPicker — `color` prop is the single source of truth.
 * All user interactions call `onChange` immediately, keeping the parent state
 * in sync without any internal derived-state gymnastics that would trigger
 * react-hooks/set-state-in-effect or react-hooks/refs lint rules.
 */
export function ColorPicker({ color, onChange, label, className }: ColorPickerProps) {
    const opacity = deriveOpacity(color);

    const presetColors = [
        '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
        '#FFFF00', '#00FFFF', '#FF00FF', '#C0C0C0', '#808080',
        '#800000', '#808000', '#008000', '#800080', '#008080', '#000080'
    ];

    const handleOpacityChange = (v: number) => {
        const baseColor = color.slice(0, 7);
        const alpha = Math.round((v / 100) * 255).toString(16).padStart(2, '0');
        onChange(`${baseColor}${alpha}`);
    };

    return (
        <div className={cn("space-y-1.5", className)}>
            {label && <Label className="text-xs text-muted-foreground">{label}</Label>}
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-start text-left font-normal px-2 h-8"
                    >
                        <div
                            className="w-4 h-4 rounded-sm mr-2 border border-border"
                            style={{ backgroundColor: color }}
                        />
                        <span className="truncate flex-1 text-xs font-mono">{color}</span>
                        <ChevronDown className="ml-auto h-3 w-3 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-3" align="start">
                    <div className="space-y-3">
                        {/* Color Area */}
                        <div className="flex gap-2">
                            <div className="relative flex-1 aspect-square rounded-md overflow-hidden border border-border">
                                <input
                                    type="color"
                                    value={isHex(color) ? color.slice(0, 7) : '#000000'}
                                    onChange={(e) => onChange(e.target.value)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div
                                    className="w-full h-full"
                                    style={{ backgroundColor: color }}
                                />
                            </div>
                            <div className="flex flex-col gap-2 w-24">
                                <div className="space-y-1">
                                    <Label className="text-[10px] text-muted-foreground">HEX</Label>
                                    <Input
                                        value={color}
                                        onChange={(e) => onChange(e.target.value)}
                                        className="h-7 text-xs font-mono px-1"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Opacity */}
                        <div className="space-y-1.5">
                            <div className="flex justify-between">
                                <Label className="text-[10px] text-muted-foreground">Opacity</Label>
                                <span className="text-[10px] text-muted-foreground">{opacity}%</span>
                            </div>
                            <Slider
                                value={[opacity]}
                                onValueChange={([v]) => handleOpacityChange(v)}
                                min={0}
                                max={100}
                                step={1}
                                className="h-2"
                            />
                        </div>

                        {/* Presets */}
                        <div className="space-y-1.5">
                            <Label className="text-[10px] text-muted-foreground">Presets</Label>
                            <div className="grid grid-cols-8 gap-1">
                                {presetColors.map((c) => (
                                    <button
                                        key={c}
                                        className="w-5 h-5 rounded-sm border border-border hover:scale-110 transition-transform focus:outline-none focus:ring-2 focus:ring-ring"
                                        style={{ backgroundColor: c }}
                                        onClick={() => onChange(c)}
                                        aria-label={`Select color ${c}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
