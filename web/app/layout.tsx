import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CloudflareAnalytics } from "@/components/cloudflare-analytics";
import { StructuredData } from "@/components/structured-data";
import { productName, siteDescription, siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${productName} | LLM Benchmark Intelligence`,
    template: `%s | ${productName}`,
  },
  description: siteDescription,
  applicationName: productName,
  authors: [{ name: productName }],
  creator: productName,
  publisher: productName,
  alternates: {
    canonical: "/",
  },
  keywords: [
    "LLM benchmarking",
    "AI infrastructure",
    "Triton Inference Server",
    "TensorRT-LLM",
    "vLLM",
    "GPU cost analytics",
    "inference observability",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: productName,
    title: `${productName} | LLM Benchmark Intelligence`,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${productName} | LLM Benchmark Intelligence`,
    description: siteDescription,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-icon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <StructuredData />
        {children}
        <CloudflareAnalytics />
      </body>
    </html>
  );
}
