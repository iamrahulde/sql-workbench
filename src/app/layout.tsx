import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SQL Workbench — Learn SQL from Beginner to Expert",
  description:
    "Interactive dark-theme SQL practice workbench with a pre-loaded relational database, 11 guided lessons, and an intelligent SQL Syntax & Error Coach.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0B0E14] font-sans text-slate-100 antialiased selection:bg-sky-500/30">
        {children}
      </body>
    </html>
  );
}
