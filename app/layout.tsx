import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Gloria_Hallelujah } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SITE_META, SITE_URL } from "@/lib/site-config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const handwriting = Gloria_Hallelujah({
  variable: "--font-handwriting",
  subsets: ["latin"],
  weight: "400",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fdfbf7" },
    { media: "(prefers-color-scheme: dark)", color: "#090a0f" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_META.title,
    template: `%s — ${SITE_META.name}`,
  },
  description: SITE_META.description,
  applicationName: SITE_META.siteName,
  keywords: [
    "Garvit Singla",
    "garvittsingla",
    "garvitsinglaa",
    "Software Engineer",
    "Systems Programming",
    "C++",
    "Rust",
    "Graphics",
    "Network Protocols",
  ],
  authors: [
    { name: SITE_META.name, url: SITE_URL },
    { name: SITE_META.name, url: SITE_META.githubUrl },
  ],
  creator: SITE_META.name,
  publisher: SITE_META.name,
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_META.title,
    description: SITE_META.description,
    url: "/",
    siteName: SITE_META.siteName,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_META.title,
    description: SITE_META.description,
    site: SITE_META.xHandle,
    creator: SITE_META.xHandle,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: SITE_META.name,
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image`,
      jobTitle: "Software Engineer",
      sameAs: [SITE_META.githubUrl, SITE_META.xUrl, SITE_META.linkedinUrl],
      knowsAbout: [
        "Systems Programming",
        "C",
        "C++",
        "Rust",
        "Computer Graphics",
        "Network Protocols",
      ],
    },
    {
      "@type": "WebSite",
      name: SITE_META.siteName,
      url: SITE_URL,
      description: SITE_META.description,
    },
  ],
};

const themeInitScript = `
  (function() {
    try {
      var urlParams = new URLSearchParams(window.location.search);
      var themeParam = urlParams.get('theme');
      var saved = localStorage.getItem('portfolio_theme');
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      var isDark = themeParam === 'dark' ? true : (themeParam === 'light' ? false : (saved === 'dark' || (!saved && prefersDark)));
      if (isDark) {
        document.documentElement.classList.add('dark');
        document.documentElement.style.setProperty('--background', '#090a0f');
        document.documentElement.style.setProperty('--foreground', '#fafafa');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.style.setProperty('--background', '#fdfbf7');
        document.documentElement.style.setProperty('--foreground', '#09090b');
      }
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${handwriting.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
