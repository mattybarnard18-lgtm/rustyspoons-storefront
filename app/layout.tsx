
import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Snowfall } from "@/components/layout/snowfall";
import { RecentPurchases } from "@/components/layout/recent-purchases";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { Tip4ServScript } from "@/components/providers/tip4serv-script";
import { getStoreWhoami } from "@/lib/api-client";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
});

const siteUrl = "https://rustyspoons-store.uk";
const logo = "/Fiery%20Rusted%20RR%20Crown%20Emblem.png";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "RR1 RustySpoons Remastered",
    template: "%s | RustySpoons Remastered",
  },

  description:
    "The official RR1 RustySpoons Remastered store. Browse exclusive Rust Console Edition kits, lifetime bundles and support the community.",

  applicationName: "RR1 RustySpoons Remastered",

  icons: {
    icon: logo,
    shortcut: logo,
    apple: logo,
  },

  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "RR1 RustySpoons Remastered",
    title: "RR1 RustySpoons Remastered",
    description:
      "The official RR1 store. Browse exclusive kits, lifetime bundles and support the RustySpoons community.",
    locale: "en_GB",
    images: [DEFAULT_OG_IMAGE],
  },

  twitter: {
    card: "summary_large_image",
    title: "RR1 RustySpoons Remastered",
    description:
      "The official RR1 RustySpoons Remastered Rust Console Edition store.",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialStore = await getStoreWhoami();

  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${archivo.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <QueryProvider>
          <Tip4ServScript />
          <Snowfall />
          <div className="min-h-screen flex flex-col">
            <Header initialStore={initialStore} />
            <main className="flex-1">
              {children}
            </main>
            <Footer initialStore={initialStore} />
          </div>
          <RecentPurchases />
        </QueryProvider>
      </body>
    </html>
  );
}
