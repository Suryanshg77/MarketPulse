import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MARKETPULSE — India Market Entry Strategy & Intelligence",
  description: "Enterprise market sizing, Indian city scoring, competitor intelligence, and unit economics"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-canvas text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}