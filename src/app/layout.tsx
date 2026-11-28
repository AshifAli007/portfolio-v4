// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import MouseVars from "./MouseVars";
import CustomCursor from "@/components/CustomCursor";
import AnalyticsTracker from "@/components/Analytics/Tracker";
import { Suspense } from "react";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Mohammad Ashif | AI Agent Engineer",
    template: "%s | Ashif Ali",
  },
  description:
    "Mohammad Ashif, AI Agent Engineer in Seattle. Production multi-agent voice AI, LLM orchestration, tool-calling, guardrails and evals, plus full-stack TypeScript, Python and AWS.",
};

// Runs before first paint: sets the theme (stored choice > OS light > dark) and the home scope.
// Keep this in the server layout <head>; do not move it into a client component.
const themeScript = `(function(){try{
var d=document.documentElement,s=null;
try{s=localStorage.getItem('theme')}catch(e){}
if(s!=='light'&&s!=='dark')s=null;
var t=s||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
d.setAttribute('data-theme',t);
var h=location.hostname;
if(location.pathname==='/'&&h!=='math.ashifdesigns.com'&&h!=='math.localhost'){d.setAttribute('data-theme-scope','home')}
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <MouseVars />
        <CustomCursor />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
