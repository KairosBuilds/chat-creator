import { useState, useRef, useCallback } from 'react';
import { useEditorStore, useCharacters } from '@/store/editorStore';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, Clock, MessageSquarePlus, Image, X } from 'lucide-react';

export function CreatorPanel() {
    const characters = useCharacters();
    const addMessageSequence = useEditorStore((s) => s.addMessageSequence);

    const [messageText, setMessageText] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedCharacterId, setSelectedCharacterId] = useState(characters[0]?.id || '');
    const [typingDuration, setTypingDuration] = useState(1500);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setSelectedImage(reader.result as string);
        };
        reader.readAsDataURL(file);
    }, []);

    const handleRemoveImage = useCallback(() => {
        setSelectedImage(null);
        if (imageInputRef.current) {
            imageInputRef.current.value = '';
        }
    }, []);

    const handleAddMessage = () => {
        if (!selectedCharacterId || (!messageText.trim() && !selectedImage)) return;

        addMessageSequence({
            characterId: selectedCharacterId,
            text: messageText.trim(),
            image: selectedImage || undefined,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            typingDuration: typingDuration,
        });

        // Reset inputs
        setMessageText('');
        setSelectedImage(null);
        if (imageInputRef.current) {
            imageInputRef.current.value = '';
        }
    };

    return (
        <div className="flex flex-col h-full bg-card border-l border-border">
            <div className="p-4 border-b border-border">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                    <Plus size={16} />
                    Add Event Sequence
                </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Character Selection */}
                <div className="space-y-2">
                    <Label>Character</Label>
                    <Select value={selectedCharacterId} onValueChange={setSelectedCharacterId}>
                        <SelectTrigger id="character-select">
                            <SelectValue placeholder="Select character" />
                        </SelectTrigger>
                        <SelectContent>
                            {characters.map((char) => (
                                <SelectItem key={char.id} value={char.id}>
                                    {char.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Message Input */}
                <div className="space-y-2">
                    <Label>Message</Label>
                    <Textarea
                        id="message-text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder="Type a message..."
                        className="min-h-[80px] resize-none"
                    />
                </div>

                {/* Image Upload */}
                <div className="space-y-2">
                    <Label>Image (Optional)</Label>
                    {selectedImage ? (
                        <div className="relative">
                            <img
                                src={selectedImage}
                                alt="Selected"
                                className="w-full h-32 object-cover rounded-lg border border-border"
                            />
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-6 w-6"
                                onClick={handleRemoveImage}
                            >
                                <X size={14} />
                            </Button>
                        </div>
                    ) : (
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={() => imageInputRef.current?.click()}
                        >
                            <Image size={14} className="mr-2" />
                            Add Image
                        </Button>
                    )}
                    <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                    />
                </div>

                {/* Timing Controls */}
                <div className="space-y-4 p-3 bg-muted/30 rounded-lg border border-border/50">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-2">
                        <Clock size={12} />
                        Sequence Settings
                    </div>

                    <div className="space-y-3">
                        <div>
                            <div className="flex justify-between mb-1">
                                <Label className="text-xs">Typing Duration</Label>
                                <span className="text-xs text-muted-foreground">{typingDuration / 1000}s</span>
                            </div>
                            <Slider
                                value={[typingDuration]}
                                onValueChange={([v]) => setTypingDuration(v)}
                                min={500}
                                max={5000}
                                step={100}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-4 border-t border-border">
                <Button className="w-full" onClick={handleAddMessage} disabled={!messageText.trim() && !selectedImage}>
                    <MessageSquarePlus className="w-4 h-4 mr-2" />
                    Add Message
                </Button>
            </div>
        </div>
    );
}
