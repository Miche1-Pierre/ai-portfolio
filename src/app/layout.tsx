import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HashLinks } from "@/components/site/hash-links";
import { site } from "@/content/site";
import "./globals.css";

// DA v3.1: Geist for everything, Geist Mono for labels, numbers and the terminal card.
// Self-hosted by next/font; variables consumed in globals.css.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });

const title = `${site.name} - ${site.title}`;
const description =
  "Full-stack software engineer moving into applied AI. Architecture, LLM agents and product design - from scoping to production. Open to remote and relocation, available from October 2026.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s - ${site.name}` },
  description,
  keywords: [
    "Pierre Michel",
    "Full-Stack Software Engineer",
    "Applied AI",
    "LLM agents",
    "RAG",
    "Next.js",
    "Spring Boot",
  ],
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  openGraph: {
    title,
    description,
    url: site.url,
    siteName: site.name,
    locale: "en_US",
    type: "website",
  },
  // Images come from src/app/opengraph-image.tsx (file-based metadata).
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
  alternates: { canonical: site.url },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: "Full-Stack Software Engineer",
  email: `mailto:${site.email}`,
  url: site.url,
  sameAs: [site.socials.github.href, site.socials.linkedin.href],
  knowsAbout: ["Applied AI", "LLM agents", "Java", "Spring Boot", "Next.js", "PostgreSQL"],
  address: { "@type": "PostalAddress", addressCountry: "FR" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geist.variable} ${geistMono.variable}`}>
      <head>
        <meta name="google-site-verification" content="9Vx6J3GIbxluE2__kWAbog-U-gc3-PSfxNK0OZFKSSo" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-dvh">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
          <HashLinks />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
