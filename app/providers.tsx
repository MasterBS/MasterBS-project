"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { appNeutralTheme } from "@/src/themes/app/app-neutral";
import "@astryxdesign/theme-neutral/fonts.css";
import "@/src/themes/app/app-neutral.css";

export type ColorMode = "light" | "dark";

const STORAGE_KEY = "color-mode";

type ColorModeContextValue = {
  mode: ColorMode;
  toggleMode: () => void;
};

const ColorModeContext = createContext<ColorModeContextValue | null>(null);

export function useColorMode(): ColorModeContextValue {
  const context = useContext(ColorModeContext);
  if (!context) {
    throw new Error("useColorMode는 Providers 안에서만 쓸 수 있습니다");
  }
  return context;
}

function readStoredMode(): ColorMode {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
}

export function Providers({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ColorMode>("light");

  useEffect(() => {
    setMode(readStoredMode());
  }, []);

  const toggleMode = () => {
    setMode((current) => {
      const next = current === "light" ? "dark" : "light";
      window.localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  };

  return (
    <ColorModeContext value={{ mode, toggleMode }}>
      <Theme theme={appNeutralTheme} mode={mode}>
        {children}
      </Theme>
    </ColorModeContext>
  );
}
