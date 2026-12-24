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
  // Large, and not on the opening scene: it must not hold back the code that is.
  preload: false,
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
    images: [{ url: "/images/og-mini-adem.png", width: 1200, height: 630, alt: `${fullName}, Data & AI Engineer. A cartoon of him steps out of a lit doorway, holding a plan` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${fullName} | Data & AI Engineer`,
    description,
    images: ["/images/og-mini-adem.png"],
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

// Decides, before first paint, whether the build replay runs: once per tab,
// homepage only, never with reduced motion or when opening a #section link. `?tour` forces a replay.
// A click on the opening scene before the code has loaded is kept in __choice.
const tourGate = `try{var d=document.documentElement,p=location.pathname,q=location.search.indexOf('tour')>-1,ok=(p==='/'||p==='/index.html')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(ok&&(q||(!location.hash&&!sessionStorage.getItem('a-toured')))){d.classList.add('building','tour-pre');if(q)d.classList.add('replaying');addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-choice]');if(b&&!window.__choice)window.__choice=b.dataset.choice},true)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`theme-architect ${newsreader.variable} ${hanken.variable} ${plexMono.variable} antialiased`}
      // The build-replay script below adds classes to <html> before hydration.
      suppressHydrationWarning
    >
      <body className="grain min-h-screen bg-paper text-ink">
        <script dangerouslySetInnerHTML={{ __html: tourGate }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        {/* Visit counts without cookies. The token only names the site, it is not a secret. */}
        {process.env.NODE_ENV === "production" && (
          <script type="module" defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "690c6c55d8d149438aa4b727226a74d4", "spa": false}' />
        )}
      </body>
    </html>
  );
}
