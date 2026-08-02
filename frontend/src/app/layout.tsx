import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Navbar from "./navbar";
import { RootErrorBoundary } from "@/components/ui/RootErrorBoundary";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["200", "400", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wortschatz | Deine Vokabeln, perfektioniert.",
  description: "Meistere die deutsche Sprache mit Stil.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${bricolage.variable} ${jetbrains.variable} h-full antialiased selection:bg-masculine selection:text-white`}
    >
      <body className="min-h-full flex flex-col bg-[#020617] text-slate-50 font-sans">
        <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-masculine/10 via-slate-950 to-slate-950 opacity-100 pointer-events-none" />
        <div className="fixed inset-0 -z-10 bg-[url('/noise.svg')] opacity-20 contrast-150 brightness-100 pointer-events-none" />

        <Providers>
          <RootErrorBoundary>
            <Navbar />
            <main className="flex-1 relative">{children}</main>
          </RootErrorBoundary>
        </Providers>
      </body>
    </html>
  );
}
