import type { Metadata } from "next";
import { Montserrat, Manrope } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";

// Variable font, so in-between weights (e.g. 650 for the name) render exactly.
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-display" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-body" });

const title = "B Srinath — Full-Stack Developer";
const description = "B Srinath — Full-Stack Developer in Hyderabad building web apps, AI products and Chrome extensions.";

// The icon, apple icon and share image come from app/icon.png, app/apple-icon.png and
// app/opengraph-image.png. On Vercel, Next.js fills in the site's address for their URLs.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "B Srinath" },
  twitter: { card: "summary_large_image", title, description },
};

// Applies the saved theme before paint so there is no light/dark flash.
// A ?theme=light|dark query overrides it (handy for previews and screenshots).
const themeScript = `try{var q=new URLSearchParams(location.search).get("theme");var t=q==="dark"||q==="light"?q:localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${montserrat.variable} ${manrope.variable}`}>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
