import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "ParaFrase AI — Smart Text Paraphrasing Tool",
  description:
    "Free AI-powered paraphrasing tool. Rephrase your text in Standard, Formal, or Creative modes instantly. No word limit.",
  keywords: ["paraphrase", "AI", "text rewriter", "rephrase", "NLP"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
