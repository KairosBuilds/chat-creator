import { useRef, useCallback } from 'react';
import { useEditorStore, useCharacters } from '@/store/editorStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Plus, Trash2, Upload, User, AlignLeft, AlignRight } from 'lucide-react';
import type { Character } from '@/types/chat';

interface CharacterItemProps {
  character: Character;
}

function CharacterItem({ character }: CharacterItemProps) {
  const updateCharacter = useEditorStore((s) => s.updateCharacter);
  const removeCharacter = useEditorStore((s) => s.removeCharacter);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        updateCharacter(character.id, { avatar: result });
      };
      reader.readAsDataURL(file);
    }
  }, [character.id, updateCharacter]);

  return (
    <div className="p-3 rounded-lg border border-border bg-control-bg space-y-3">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className="relative w-12 h-12 rounded-full overflow-hidden bg-muted cursor-pointer group flex-shrink-0"
          onClick={() => fileInputRef.current?.click()}
        >
          {character.avatar ? (
            <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <User size={20} />
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Upload size={16} className="text-white" />
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarUpload}
          />
        </div>

        {/* Name & Delete */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Input
              value={character.name}
              onChange={(e) => updateCharacter(character.id, { name: e.target.value })}
              className="flex-1 h-8 text-sm bg-input border-border"
              placeholder="Character name"
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => removeCharacter(character.id)}
            >
              <Trash2 size={14} />
            </Button>
          </div>

          {/* Alignment */}
          <ToggleGroup
            type="single"
            value={character.alignment}
            onValueChange={(value: 'left' | 'right') => {
              if (value) updateCharacter(character.id, { alignment: value });
            }}
            className="justify-start"
          >
            <ToggleGroupItem
              value="left"
              size="sm"
              className="h-7 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              <AlignLeft size={12} className="mr-1" />
              Left
            </ToggleGroupItem>
            <ToggleGroupItem
              value="right"
              size="sm"
              className="h-7 text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            >
              <AlignRight size={12} className="mr-1" />
              Right
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>
    </div>
  );
}

export function CharacterManager() {
  const characters = useCharacters();
  const addCharacter = useEditorStore((s) => s.addCharacter);

  const handleAddCharacter = useCallback(() => {
    const defaultAlignment = characters.length % 2 === 0 ? 'left' : 'right';
    addCharacter({
      name: `Character ${characters.length + 1}`,
      avatar: null,
      alignment: defaultAlignment,
    });
  }, [characters.length, addCharacter]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <User size={14} className="text-primary" />
          Characters ({characters.length})
        </h3>
        <Button variant="default" size="sm" onClick={handleAddCharacter} className="h-7 text-xs">
          <Plus size={12} className="mr-1" />
          Add
        </Button>
      </div>

      <div className="space-y-2">
        {characters.map((character) => (
          <CharacterItem key={character.id} character={character} />
        ))}

        {characters.length === 0 && (
          <div className="text-center py-6 text-muted-foreground text-sm">
            No characters. Add at least one!
          </div>
        )}
      </div>
    </div>
  );
}
