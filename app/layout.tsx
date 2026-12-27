import type { Metadata, Viewport } from "next";
import "@fontsource-variable/golos-text";
import "@fontsource-variable/literata";
import "./globals.css";

export const metadata: Metadata = {
  title: "Итоги встречи",
  description: "Вставьте расшифровку и получите краткое резюме и список задач.",
};

export const viewport: Viewport = { themeColor: "#edf0f3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
