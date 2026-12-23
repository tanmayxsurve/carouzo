import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AppConfigProvider } from "@/components/AppConfig";
import { CloudBridge } from "@/components/CloudBridge";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "@fontsource/playfair-display/400.css";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/500.css";
import "@fontsource/playfair-display/500-italic.css";
import "@fontsource/playfair-display/600.css";
import "@fontsource/playfair-display/600-italic.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/playfair-display/800.css";
import "@fontsource/playfair-display/800-italic.css";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/600.css";
import "@fontsource/oswald/700.css";
import "@fontsource/anton/400.css";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/dm-serif-display/400.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/600.css";
import "./globals.css";

// Read auth config per request so Cloudflare vars/secrets work at runtime.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://carouzo.workers.dev"
  ),
  title: "Carouzo — AI carousel maker for every social platform",
  description:
    "Turn one idea into a designed, swipe-worthy carousel for Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest. AI writes the copy, templates handle the design, you hit export.",
  applicationName: "Carouzo",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    siteName: "Carouzo",
    title: "Carouzo — AI carousel maker for every social platform",
    description:
      "Turn one idea into a designed, swipe-worthy carousel for Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest. AI writes the copy, templates handle the design, you hit export.",
  },
  twitter: {
    card: "summary",
    title: "Carouzo — AI carousel maker for every social platform",
    description:
      "Turn one idea into a designed, swipe-worthy carousel for Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest.",
  },
};

const SOFTWARE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Carouzo",
  applicationCategory: "DesignApplication",
  operatingSystem: "Web",
  description:
    "AI carousel maker for Instagram, TikTok, LinkedIn, Facebook, Threads and Pinterest. Turns a topic or pasted text into editable carousel slides in 4:5, 1:1, 9:16 and 2:3, then exports PNGs or a PDF.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "AI carousel generation",
    "30 templates across 10 categories",
    "16 palettes + custom colours",
    "Brand kit",
    "Formats for Instagram, TikTok, LinkedIn, Facebook, Threads & Pinterest",
    "PNG & PDF export",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const authEnabled = Boolean(publishableKey && process.env.CLERK_SECRET_KEY);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          // Applies the saved (or system) theme before first paint to avoid a flash.
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("carouzo-theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SOFTWARE_SCHEMA) }}
        />
        <AppConfigProvider authEnabled={authEnabled}>
          {authEnabled && publishableKey ? (
            <ClerkProvider
              publishableKey={publishableKey}
              signInUrl="/sign-in"
              signUpUrl="/sign-up"
              signInFallbackRedirectUrl="/editor"
              signUpFallbackRedirectUrl="/editor"
            >
              <CloudBridge />
              {children}
            </ClerkProvider>
          ) : (
            children
          )}
        </AppConfigProvider>
      </body>
    </html>
  );
}
