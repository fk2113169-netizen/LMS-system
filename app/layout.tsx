import type { Metadata } from "next";
import "../styles/globals.css";
import ClientInitializer from "./ClientInitializer";

export const metadata: Metadata = {
  title: "HAYAT SCHOOL SYSTEM LMS - Premium Learning Platform",
  description: "Enterprise-grade Learning Management System built with Next.js, Supabase, and TailwindCSS",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <head>
        {/* Preconnect for Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Inter Font */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        
        {/* Material Symbols Outlined (used across all mockups) */}
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-background-light text-on-surface antialiased">
        <ClientInitializer>
          {children}
        </ClientInitializer>
      </body>
    </html>
  );
}
