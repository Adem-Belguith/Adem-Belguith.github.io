import type { Metadata, Viewport } from "next";
import { Newsreader, Hanken_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { person } from "@/data/profile";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Set NEXT_PUBLIC_SITE_URL to the deployed domain so social previews resolve.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const fullName = `${person.firstName} ${person.lastName}`;
const description =
  "Computer science engineer in data science and AI. Pipelines, models and the production work around them, built to be used, not just demoed.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${fullName} | Data & AI Engineer`,
  description,
  authors: [{ name: fullName }],
  keywords: [
    "Adem Belguith",
    "Data Science",
    "Machine Learning",
    "AI Engineer",
    "Data Engineering",
    "NLP",
    "MLOps",
    "Tunis",
  ],
  openGraph: {
    type: "profile",
    title: `${fullName} | Data & AI Engineer`,
    description,
    images: [{ url: "/images/og-card.png", width: 1200, height: 630, alt: `${fullName}, Data & AI Engineer` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${fullName} | Data & AI Engineer`,
    description,
    images: ["/images/og-card.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#141311",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: fullName,
  jobTitle: "Data & AI Engineer",
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Tunis", addressCountry: "TN" },
  alumniOf: "ESPRIT — Private Higher School of Engineering and Technology",
  sameAs: [person.linkedin, person.github].filter(Boolean),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`theme-architect ${newsreader.variable} ${hanken.variable} ${plexMono.variable} antialiased`}
    >
      <body className="grain min-h-screen bg-paper text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
