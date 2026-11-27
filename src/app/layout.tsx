import { Analytics } from '@vercel/analytics/next';
import type { Metadata, Viewport } from "next";
import "./globals.css";
import AssistantChat from "@/components/AssistantChat";

export const metadata: Metadata = {
  title: "Science",
  description: "منصة ملخصات المحاضرات الذكية لطلاب كلية العلوم (Faculty of Science) بأعلى دقة علمية وتنظيم أكاديمي",
  metadataBase: new URL("https://3loom-azhar.vercel.app"),
  openGraph: {
    title: "Science",
    description: "ملخصات محاضرات كلية العلوم",
    siteName: "Science",
    locale: "ar_EG",
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/pwa/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/pwa/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Science",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d0e" },
    { media: "(prefers-color-scheme: light)", color: "#f0f9ff" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className="h-full dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-transparent text-[#0f172a] dark:text-[#f8fafc] antialiased selection:bg-cyan-400/30 selection:text-slate-900 dark:selection:text-white transition-colors duration-300">
        {children}
        <AssistantChat />
        <Analytics />
      </body>
    </html>
  );
}
