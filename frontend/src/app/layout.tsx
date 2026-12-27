import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
import Navbar from "./navbar";
import { RootErrorBoundary } from "@/components/ui/RootErrorBoundary";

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
      className="dark h-full antialiased selection:bg-masculine selection:text-white"
    >
      <body className="min-h-full flex flex-col bg-[#020617] text-slate-50 font-sans">
        <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-masculine/10 via-slate-950 to-slate-950 opacity-100 pointer-events-none" />
        <div className="fixed inset-0 -z-10 bg-[url('/noise.svg')] opacity-20 pointer-events-none" />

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
