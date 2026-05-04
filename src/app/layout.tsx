import { Hind_Siliguri, Inter } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata = {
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
    <html lang="bn" className={`${hindSiliguri.variable} ${inter.variable}`}>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
