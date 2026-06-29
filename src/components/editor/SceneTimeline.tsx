import { useCallback, useState } from 'react';
import { useEditorStore, useCharacters } from '@/store/editorStore';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Clock,
  Trash2,
  GripVertical,
  MessageSquare,
  Smile,
  Loader2,
  Image as ImageIcon,
  Edit
} from 'lucide-react';
import type { TimelineEvent, MessageEvent } from '@/types/chat';

interface SortableEventProps {
  event: TimelineEvent;
  isActive: boolean;
  info: {
    icon: React.ReactNode;
    title: string;
    detail: string;
    color: string;
  };
  onDelete: () => void;
  onEdit: () => void;
}

function SortableEvent({ event, isActive, info, onDelete, onEdit }: SortableEventProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: event.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`p-3 rounded-lg border text-sm transition-all relative group ${isActive ? 'opacity-100' : 'opacity-60'
        } ${info.color}`}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <GripVertical size={16} className="text-muted-foreground" />
      </div>

      {/* Time Indicator Line */}
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-current opacity-20" />

      <div className="flex items-center justify-between mb-1 ml-4">
        <div className="flex items-center gap-2 font-medium">
          {info.icon}
          <span className="text-xs">{info.title}</span>
        </div>
        <span className="text-[10px] font-mono opacity-70">
          {(event.startTime / 1000).toFixed(2)}s
        </span>
      </div>

      <div className="pl-10 text-xs text-muted-foreground truncate opacity-80">
        {info.detail}
      </div>

      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
        {event.type === 'message' && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={onEdit}
          >
            <Edit size={12} />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 size={12} />
        </Button>
      </div>
    </div>
  );
}

export function SceneTimeline() {
  const events = useEditorStore((s) => s.events);
  const updateEvent = useEditorStore((s) => s.updateEvent);
  const playback = useEditorStore((s) => s.playback);
  const removeEvent = useEditorStore((s) => s.removeEvent);
  const characters = useCharacters();

  const [editingEvent, setEditingEvent] = useState<MessageEvent | null>(null);
  const [editText, setEditText] = useState('');
  const [editStartTime, setEditStartTime] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Helper to get label and icon for event
  const getEventInfo = (event: TimelineEvent) => {
    const char = characters.find(c => c.id === event.senderId);
    const name = char?.name || 'Unknown';

    switch (event.type) {
      case 'typing':
        return {
          icon: <Loader2 size={14} className="animate-spin" />,
          title: `${name} is typing`,
          detail: `${event.duration}ms`,
          color: 'bg-blue-500/10 border-blue-500/20 text-blue-500'
        };
      case 'message': {
        const hasImage = event.image ? ' 📷' : '';
        return {
          icon: event.image ? <ImageIcon size={14} /> : <MessageSquare size={14} />,
          title: `${name} sent message${hasImage}`,
          detail: event.content || '(Image only)',
          color: 'bg-green-500/10 border-green-500/20 text-green-500'
        };
      }
      case 'reaction':
        return {
          icon: <Smile size={14} />,
          title: `${name} reacted`,
          detail: event.reaction,
          color: 'bg-orange-500/10 border-orange-500/20 text-orange-500'
        };
    }
  };

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = events.findIndex((e) => e.id === active.id);
      const newIndex = events.findIndex((e) => e.id === over.id);

      // Reorder events and shift timestamps to preserve relative gaps
      const reorderedEvents = arrayMove(events, oldIndex, newIndex);
      const timestamps = reorderedEvents.map(e => e.startTime);
      const gaps: number[] = [];
      for (let i = 1; i < timestamps.length; i++) {
        gaps.push(timestamps[i] - timestamps[i - 1]);
      }

      let currentTime = reorderedEvents[0].startTime;
      for (let i = 0; i < reorderedEvents.length; i++) {
        const evt = reorderedEvents[i];
        const updatedEvent = { ...evt, startTime: currentTime };
        updateEvent(updatedEvent.id, updatedEvent);
        if (i < gaps.length) {
          currentTime += gaps[i];
        }
      }
    }
  }, [events, updateEvent]);

  const handleEditClick = (event: MessageEvent) => {
    setEditingEvent(event);
    setEditText(event.content);
    setEditStartTime(event.startTime / 1000); // Convert to seconds
  };

  const handleSaveEdit = () => {
    if (editingEvent) {
      updateEvent(editingEvent.id, {
        ...editingEvent,
        content: editText,
        startTime: editStartTime * 1000, // Convert back to ms
      });
      setEditingEvent(null);
    }
  };

  return (
    <>
      <div className="space-y-4 h-full flex flex-col">
        <div className="flex items-center justify-between flex-shrink-0">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Clock size={14} className="text-primary" />
            Event Stack ({events.length})
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-0">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={events.map(e => e.id)}
              strategy={verticalListSortingStrategy}
            >
              {events.map((event) => {
                const info = getEventInfo(event);
                const isActive = playback.currentTime >= event.startTime;

                return (
                  <SortableEvent
                    key={event.id}
                    event={event}
                    isActive={isActive}
                    info={info}
                    onDelete={() => removeEvent(event.id)}
                    onEdit={() => event.type === 'message' && handleEditClick(event as MessageEvent)}
                  />
                );
              })}
            </SortableContext>
          </DndContext>

          {events.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-xs">
              Timeline is empty.
              <br />
              Add messages from the "Add" tab.
            </div>
          )}
        </div>
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingEvent} onOpenChange={(open) => !open && setEditingEvent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Message</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Message Text</Label>
              <Textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                placeholder="Message content..."
                className="min-h-[100px]"
              />
            </div>
            <div className="space-y-2">
              <Label>Start Time (seconds)</Label>
              <Input
                type="number"
                value={editStartTime}
                onChange={(e) => setEditStartTime(parseFloat(e.target.value))}
                step="0.1"
                min="0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingEvent(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
