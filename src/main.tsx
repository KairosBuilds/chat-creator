import '@fontsource/geist-sans/400.css';
import '@fontsource/geist-sans/500.css';
import '@fontsource/geist-sans/600.css';
import '@fontsource/geist-sans/700.css';
import '@fontsource/geist-mono/400.css';
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

try {
    const root = document.getElementById("root");
    if (root) {
        createRoot(root).render(<App />);
    } else {
        console.error("Main.tsx: Root element not found!");
    }
} catch (e) {
    console.error("Main.tsx: Error during render:", e);
}
