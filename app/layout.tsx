import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import "./retro.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const socialImage = siteUrl ? new URL(`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/social-preview.svg`, siteUrl).toString() : undefined;

export const metadata: Metadata = {
  title: "AyushOS — Ayush Verma",
  description: "A desktop inspired portfolio by Ayush Verma, a Computer Science student building full-stack apps and learning about AI.",
  applicationName: "AyushOS",
  keywords: ["Ayush Verma", "portfolio", "full-stack developer", "React", "Next.js", "AI/ML learner"],
  authors: [{ name: "Ayush Verma" }],
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  openGraph: {
    title: "AyushOS — Ayush Verma",
    description: "Projects, learning notes, and a developer portfolio in a desktop inspired interface.",
    type: "website",
    ...(socialImage ? { images: [{ url: socialImage, width: 1200, height: 630, alt: "AyushOS portfolio desktop" }] } : {}),
  },
  twitter: { card: "summary_large_image", title: "AyushOS — Ayush Verma", description: "A desktop inspired developer portfolio.", ...(socialImage ? { images: [socialImage] } : {}) },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 5, themeColor: "#f1b1a0" };

const themeBootstrap = `try{var t=localStorage.getItem("ayushos:v1:environment-v2");if(["sunset","day","night","cyber","classic"].indexOf(t)<0){var o=localStorage.getItem("ayushos:v1:theme");t=o==="dark"?"classic":o==="day"||o==="night"?o:"sunset"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="sunset"}`;
const structuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: "Ayush Verma",
      email: "mailto:ayush.verma2_cs23@gla.ac.in",
      jobTitle: "Computer Science student and full-stack developer",
      alumniOf: { "@type": "CollegeOrUniversity", name: "GLA University" },
      sameAs: ["https://github.com/ayush-verma-15", "https://www.linkedin.com/in/ayush-verma-58990928b/", "https://leetcode.com/u/ayush_raghav_15/"],
    },
    { "@type": "WebSite", name: "AyushOS" },
  ],
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><meta name="color-scheme" content="dark light" /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} /></head><body>{children}<Script id="theme-bootstrap" strategy="beforeInteractive">{themeBootstrap}</Script></body></html>;
}
