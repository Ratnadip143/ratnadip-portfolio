import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Chatbot from "./components/Chatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ratnadip-portfolio.vercel.app"),
  title: {
    default: "Ratnadip Roy | Portfolio",
    template: "%s | Ratnadip Roy",
  },

  description:
    "B.Tech CSE (Cloud Computing & Generative AI) student at Lovely Professional University, Open Source Contributor, Full Stack Developer, and IIT Roorkee Cognizance 2026 Winner.",
  keywords: [
    "Ratnadip Roy",
    "Portfolio",
    "Cloud Computing",
    "Generative AI",
    "Full Stack Development",
    "Next.js",
    "React",
    "LPU",
  ],

  authors: [
    {
      name: "Ratnadip Roy",
    },
  ],

  openGraph: {
    title: "Ratnadip Roy | Portfolio",

    description:
      "B.Tech CSE (Cloud Computing & Generative AI) student at Lovely Professional University.",

    url: "https://ratnadip-portfolio.vercel.app/",

    siteName: "Ratnadip Roy | Portfolio",

    images: [
      {
    url:"https://ratnadip-portfolio.vercel.app/profile1.jpg",
        width: 1200,
        height: 630,
        alt:"Ratnadip Roy | Portfolio",
      },
    ],

    locale: "en_US",
    type: "website",
  },
twitter: {
    card: "summary_large_image",
    title: "Ratnadip Roy | Portfolio",
    description:
      "B.Tech CSE (Cloud Computing & Generative AI) student at Lovely Professional University.",
    images: ["https://ratnadip-portfolio.vercel.app/profile1.jpg"],
},
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
<body
  className={`${geistSans.variable} ${geistMono.variable} min-h-full antialiased`}
>
  {children}
  <Chatbot />

  <Toaster
    richColors
    position="top-right"
    closeButton
    duration={3000}
  />
</body>
    </html>
  );
}