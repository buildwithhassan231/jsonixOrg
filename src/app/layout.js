import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "react-hot-toast";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata = {
  metadataBase: new URL("https://Jsonix.dev"),
  title: {
    default: "Jsonix — Free Online JSON Tools for Developers",
    template: "%s | Jsonix",
  },
  description:
    "Free online JSON formatter, validator, minifier, diff tool, and converter. Fast, private, no signup. All processing happens in your browser.",
  keywords: [
    "json formatter","json validator","json minifier","json diff",
    "json to csv","online json tools","free json formatter",
    "json beautifier","json parser online",
  ],
  authors: [{ name: "Jsonix" }],
  creator: "Jsonix",
  publisher: "Jsonix",
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website", locale: "en_US", url: "https://Jsonix.dev", siteName: "Jsonix",
    title: "Jsonix — Free Online JSON Tools for Developers",
    description: "Format, validate, minify, diff and convert JSON instantly. 100% private — no data leaves your browser.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Jsonix — Free Online JSON Developer Tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jsonix — Free Online JSON Tools",
    description: "Format, validate, minify and convert JSON online. Free, fast, private.",
    images: ["/og-image.png"],
    creator: "@Jsonix",
  },
  verification: { google: "REPLACE_WITH_GOOGLE_SEARCH_CONSOLE_ID" },
  alternates: { canonical: "https://Jsonix.dev" },
};

const websiteSchemaJson = JSON.stringify({
  "@context": "https://schema.org", "@type": "WebSite",
  name: "Jsonix", url: "https://Jsonix.dev",
  description: "Free online JSON tools for developers",
  potentialAction: { "@type": "SearchAction", target: "https://Jsonix.dev/formatter?q={search_term_string}", "query-input": "required name=search_term_string" },
});

const orgSchemaJson = JSON.stringify({
  "@context": "https://schema.org", "@type": "Organization",
  name: "Jsonix", url: "https://Jsonix.dev",
  logo: "https://Jsonix.dev/logo.png",
  description: "Free online developer tools for working with JSON data",
  sameAs: [],
});

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#0D0F12" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: websiteSchemaJson }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: orgSchemaJson }} />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 2000,
              style: {
                background: "#13161B",
                color: "#E2E8F0",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "8px",
                fontSize: "13px",
                fontFamily: "var(--font-geist-sans)",
                padding: "10px 14px",
              },
              success: {
                iconTheme: { primary: "#10B981", secondary: "#0D0F12" },
                style: { borderColor: "rgba(16,185,129,0.2)" },
              },
              error: {
                iconTheme: { primary: "#EF4444", secondary: "#0D0F12" },
                style: { borderColor: "rgba(239,68,68,0.2)" },
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
