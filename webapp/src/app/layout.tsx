import type { Metadata } from "next";
import ThemeRegistry from "../components/ThemeRegistry";
import { Nav } from "./nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "買い物エージェント",
  description: "在庫管理・買い物リスト生成",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <ThemeRegistry>
          <Nav />
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}
