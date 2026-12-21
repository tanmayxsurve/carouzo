import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import {
  Inter,
  Playfair_Display,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import { AppConfigProvider } from "@/components/AppConfig";
import { CloudBridge } from "@/components/CloudBridge";
import "./globals.css";

// Read auth config per request so Cloudflare vars/secrets work at runtime.
export const dynamic = "force-dynamic";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Carousel — AI carousel maker for Instagram & LinkedIn",
  description:
    "Turn one idea into a designed, swipe-worthy carousel for Instagram and LinkedIn. AI writes the copy, templates handle the design, you hit export.",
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
            __html: `(function(){try{var t=localStorage.getItem("carousel-theme");var d=t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${jakarta.variable} ${inter.variable} ${playfair.variable} ${grotesk.variable} antialiased`}
      >
        <AppConfigProvider authEnabled={authEnabled}>
          {authEnabled && publishableKey ? (
            <ClerkProvider publishableKey={publishableKey}>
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
