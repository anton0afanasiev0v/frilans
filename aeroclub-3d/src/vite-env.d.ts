/// <reference types="vite/client" />

declare global {
  interface Window {
    tr?: (key: string) => string;
    setLang?: (lang: string) => void;
    applyLang?: () => void;
    __aeroclub3d?: unknown;
  }
}

export {};
