"use client";

import { useEffect } from "react";

// Цей компонент читає збережену тему та застосовує клас до <html>
// Він рендериться на клієнті, щоб уникнути flash of wrong theme
export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const theme = localStorage.getItem("theme");
    if (theme === "light") {
      document.documentElement.classList.add("light");
    } else {
      document.documentElement.classList.remove("light");
    }
  }, []);

  return <>{children}</>;
}
