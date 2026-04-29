import type { Metadata } from "next";
import { Inter, Merriweather } from "next/font/google";
import "./globals.css";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-merriweather",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://boluhaber.com.tr";

export const metadata: Metadata = {
  title: {
    default: "Bolu Haber | Bolu'nun Haber Merkezi",
    template: "%s | Bolu Haber",
  },
  description: "Bolu ve ilçelerinden son dakika haberleri, gündem, ekonomi, spor ve daha fazlası.",
  keywords: ["bolu haber", "bolu son dakika", "bolu gündem", "bolu haberleri"],
  metadataBase: new URL(siteUrl),
  alternates: {
    types: {
      "application/rss+xml": [
        { url: `${siteUrl}/feed.xml`, title: "Bolu Haber RSS" },
      ],
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${merriweather.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased bg-white text-gray-900">
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}
