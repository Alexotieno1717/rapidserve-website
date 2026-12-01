import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "RapidServe | Process Serving & Administrative Support",
    template: "%s | RapidServe",
  },
  description:
    "RapidServe: reliable process serving, document support and remote administration from Castlegar, British Columbia.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${dmSans.variable} ${newsreader.variable} h-full`}
    >
      <body className="flex min-h-full flex-col font-sans text-base leading-[1.6] text-rs-ink">
        <a
          className="fixed top-[-6rem] left-4 z-99 bg-white p-[0.8rem] focus:top-4"
          href="#main"
        >
          Skip to content
        </a>
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
