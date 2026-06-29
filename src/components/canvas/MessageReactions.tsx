import { useMemo } from 'react';
import { useEditorStore, useColorSettings } from '@/store/editorStore';
interface ReactionItem {
  id: string;
  emoji: string;
  characterId: string;
}

interface MessageReactionsProps {
  reactions: ReactionItem[];
  scale?: number;
  isRight?: boolean;
}

export function MessageReactions({ reactions, scale = 1, isRight = false }: MessageReactionsProps) {
  const colors = useColorSettings();
  const getCharacter = useEditorStore((s) => s.getCharacter);

  // Group reactions by emoji
  const groupedReactions = useMemo(() => {
    const groups: Record<string, { emoji: string; count: number; characterNames: string[] }> = {};

    reactions.forEach((reaction) => {
      if (!groups[reaction.emoji]) {
        groups[reaction.emoji] = { emoji: reaction.emoji, count: 0, characterNames: [] };
      }
      groups[reaction.emoji].count++;
      const char = getCharacter(reaction.characterId);
      if (char) {
        groups[reaction.emoji].characterNames.push(char.name);
      }
    });

    return Object.values(groups);
  }, [reactions, getCharacter]);

  const scaledPadding = 6 * scale;
  const scaledFontSize = 14 * scale;
  const scaledGap = 4 * scale;

  return (
    <div
      className={`flex flex-wrap gap-1 mt-1 ${isRight ? 'justify-end' : 'justify-start'}`}
      style={{ gap: scaledGap }}
    >
      {groupedReactions.map((group, index) => (
        <div
          key={`${group.emoji}-${index}`}
          className="flex items-center animate-reaction-pop"
          style={{
            backgroundColor: colors.reactionColor,
            padding: `${scaledPadding / 2}px ${scaledPadding}px`,
            borderRadius: 999,
            fontSize: scaledFontSize,
            animationDelay: `${index * 100}ms`,
          }}
          title={group.characterNames.join(', ')}
        >
          <span style={{ transform: `scale(${1.1})` }}>{group.emoji}</span>
          {group.count > 1 && (
            <span
              className="ml-1 text-muted-foreground"
              style={{ fontSize: scaledFontSize * 0.85 }}
            >
              {group.count}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
