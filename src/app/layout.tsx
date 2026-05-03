import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Craftera BD - Hand-Painted Glow Bottle Lamps | হাতে আঁকা বোতল ল্যাম্প",
  description:
    "Local artist-দের হাতে আঁকা Craftera Glow Bottle — bedroom, desk, balcony বা gift-এর জন্য warm fairy light décor। Cash on Delivery সারা বাংলাদেশে।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body style={{ margin: 0, padding: 0 }}>
        {children}
      </body>
    </html>
  );
}
