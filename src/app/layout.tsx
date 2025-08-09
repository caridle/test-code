import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Z.ai 代码脚手架 - AI 驱动的开发",
  description: "为 Z.ai 的 AI 驱动开发优化的现代化 Next.js 脚手架。使用 TypeScript、Tailwind CSS 和 shadcn/ui 构建。",
  keywords: ["Z.ai", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "AI 开发", "React"],
  authors: [{ name: "Z.ai 团队" }],
  openGraph: {
    title: "Z.ai 代码脚手架",
    description: "使用现代化 React 栈进行 AI 驱动开发",
    url: "https://chat.z.ai",
    siteName: "Z.ai",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Z.ai 代码脚手架",
    description: "使用现代化 React 栈进行 AI 驱动开发",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
