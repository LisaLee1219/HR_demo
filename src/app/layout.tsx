import type { Metadata } from "next";
import { Inspector } from "react-dev-inspector";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Talent Spec Clarifier — 招聘画像澄清 Agent",
    template: "%s | Talent Spec Clarifier",
  },
  description:
    "将模糊的招聘描述转化为结构化、可观察、可验证的 Talent Specification。AI 驱动的招聘画像澄清工具。",
  keywords: [
    "招聘画像",
    "人才画像",
    "Persona Clarification",
    "Talent Spec",
    "AI 招聘",
    "候选人匹配",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === "DEV";

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
