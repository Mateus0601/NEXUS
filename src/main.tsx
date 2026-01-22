import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
console.log('=== DIAGNÓSTICO NEXUS ==='); console.log('Versão:', new Date().toISOString());
