import type { Metadata, Viewport } from "next";
import "wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.css";
import "./globals.css";
import "../styles/site.css";

export const metadata: Metadata = {
  title: "찍먹go",
  description: "부산대 부트캠프 PBL 과정을 알아보고, 게임으로 10분간 체험해요.",
};

export const viewport: Viewport = { themeColor: "#1c1b3a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
