# Chat Creator

A browser-based chat animation video creator. Compose realistic chat conversations with typing indicators, reactions, and sound effects — then export as high-quality MP4 video up to 4K resolution.

## Features

- **Timeline-driven**: Compose messages, typing events, and reactions on a timeline with drag-and-drop reordering
- **Real-time Playback**: Preview animations with play/pause/seek and variable speed (0.5x–3x)
- **Video Export**: Render directly to MP4 (H.264 + AAC) at 30fps with preset resolutions (4K, 1080p, 720p, 9:16, 1:1)
- **Sound Effects**: Per-event audio (typing, send, reaction) mixed into the exported video
- **Visual Customization**: Solid/gradient/image backgrounds, bubble radius/max-width, font sizes, avatar shape/size/border, entry animations (fade/slide/scale), typing indicators
- **One-click Themes**: Presets mimicking iMessage, WhatsApp, Telegram, Instagram, Discord, and ChatGPT
- **Dark/Light Modes**: Independent themes for the editor UI and the canvas preview
- **Character Management**: Add characters with names, avatar uploads, and left/right alignment

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18, TypeScript |
| Build | Vite 7 (SWC) |
| Styling | Tailwind CSS 3 |
| State | Zustand 5 |
| UI | Radix Primitives |
| Routing | React Router 6 |
| Drag & Drop | dnd-kit |
| Icons | Lucide React |
| Video | html-to-image + mediabunny (FFmpeg WASM) |
| Fonts | Geist Sans + Geist Mono |

## Getting Started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc + vite production build
npm run preview    # preview production build
```

## Usage

1. **Characters** tab — add participants with names and avatar uploads
2. **Scenes** tab — drag to reorder events, click to edit timings
3. **Add** tab — compose messages with character, text, image, and typing duration
4. **Settings panel** — customize Page (canvas/header/background), Chat (bubbles/text/avatars), Colors, and Advanced (animation/sound)
5. **Preview** — use playback controls to review the animation at variable speed
6. **Export** — open record mode, select resolution, and export as MP4

## Project Structure

```
src/
├── App.tsx                        # Routing + providers
├── main.tsx                       # Entry point
├── index.css                      # Tailwind + CSS variables + animations
├── components/
│   ├── canvas/                    # Chat preview components
│   │   ├── ChatCanvas.tsx         # Scaled timeline-driven canvas renderer
│   │   ├── ChatHeader.tsx         # Group header with photo/name
│   │   ├── MessageBubble.tsx      # Message bubble with avatar/text/image/reactions
│   │   └── MessageReactions.tsx   # Grouped reaction badges
│   ├── editor/                    # Editor panels
│   │   ├── SceneTimeline.tsx      # Drag-and-drop event list
│   │   ├── CharacterManager.tsx   # Character CRUD
│   │   ├── CreatorPanel.tsx       # Message composer
│   │   ├── PlaybackControls.tsx   # Transport controls + speed
│   │   ├── ThemePresets.tsx       # One-click theme presets
│   │   └── settings/
│   │       ├── PageSettings.tsx   # Canvas, header, background, layout
│   │       ├── ChatSettings.tsx   # Bubbles, text, avatars, visibility
│   │       ├── ColorSettings.tsx  # All color pickers
│   │       └── AdvancedSettings.tsx # Animation, sound, playback
│   └── ui/                        # Radix-based UI primitives
├── hooks/
│   ├── usePlaybackEngine.ts       # requestAnimationFrame playback loop
│   ├── useSoundPlayer.ts          # Audio effect manager
│   └── useVideoRecorder.ts        # MP4 video export via mediabunny
├── pages/
│   ├── EditorPage.tsx             # Main editor (route /)
│   ├── RecordPage.tsx             # Fullscreen export mode (route /record)
│   └── NotFound.tsx               # 404
├── store/
│   ├── editorStore.ts             # Zustand store (all editor state)
│   └── themeStore.ts              # Persisted theme settings
└── types/
    └── chat.ts                    # TypeScript interfaces
```

## License

MIT
