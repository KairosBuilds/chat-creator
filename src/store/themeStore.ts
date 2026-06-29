import { create } from 'zustand';
import { persist } from 'zustand/middleware';

function applyThemeClass(theme: 'light' | 'dark') {
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function loadInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem('theme-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.state?.theme === 'light' || parsed?.state?.theme === 'dark') {
        return parsed.state.theme;
      }
    }
  } catch {
    // ignore parse errors
  }
  return 'dark';
}

interface ThemeState {
    theme: 'light' | 'dark';
    canvasTheme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
    toggleTheme: () => void;
    setCanvasTheme: (theme: 'light' | 'dark') => void;
    toggleCanvasTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: loadInitialTheme(),
            canvasTheme: loadInitialTheme(),
            setTheme: (theme) => {
                set({ theme });
                applyThemeClass(theme);
            },
            toggleTheme: () =>
                set((state) => {
                    const newTheme = state.theme === 'light' ? 'dark' : 'light';
                    applyThemeClass(newTheme);
                    return { theme: newTheme };
                }),
            setCanvasTheme: (canvasTheme) => set({ canvasTheme }),
            toggleCanvasTheme: () =>
                set((state) => ({
                    canvasTheme: state.canvasTheme === 'light' ? 'dark' : 'light',
                })),
        }),
        {
            name: 'theme-storage',
        }
    )
);

// Apply theme on initial load
if (typeof window !== 'undefined') {
  const theme = loadInitialTheme();
  applyThemeClass(theme);
}
