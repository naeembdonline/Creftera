import type { Metadata } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Craftera BD - Hand-Painted Glow Bottle Lamps | হাতে আঁকা বোতল ল্যাম্প",
  description:
    "বাংলাদেশের প্রথম হ্যান্ড পেইন্টেড বোতল ল্যাম্প। প্রতিটা ফুল নিজের হাতে আঁকা। শুধু লাইট না, এটা আর্ট। Order now on WhatsApp!",
  keywords: [
    "Craftera",
    "handmade",
    "glow bottle",
    "fairy lamp",
    "hand-painted",
    "Bangladesh",
    "home decor",
    "হ্যান্ডমেড",
    "ল্যাম্প",
  ],
  openGraph: {
    title: "Craftera BD - Hand-Painted Glow Bottle Lamps",
    description:
      "বাংলাদেশের প্রথম হ্যান্ড পেইন্টেড বোতল ল্যাম্প। প্রতিটা ফুল নিজের হাতে আঁকা।",
    type: "website",
    url: "https://craftera.bd",
    images: ["/images/hero-lamp.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body
        className={`${hindSiliguri.variable} ${inter.variable} antialiased`}
        style={{
          backgroundColor: "#FDFBF7",
          color: "#2C2724",
          fontFamily: "var(--font-hind), var(--font-inter), sans-serif",
        }}
      >
        {children}
      </body>
    </html>
  );
}
