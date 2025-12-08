import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kalkulator Jasa Desain | Hitung Biaya Profesional",
  description: "Kalkulator profesional untuk menghitung biaya jasa desain dengan memperhitungkan seluruh biaya operasional. Dapatkan harga yang akurat dan transparan untuk klien Anda.",
  keywords: ["kalkulator desain", "biaya jasa desain", "hitung tarif desain", "design pricing calculator"],
  openGraph: {
    title: "Kalkulator Jasa Desain | Hitung Biaya Profesional",
    description: "Hitung biaya jasa desain Anda dengan akurat dan profesional",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
