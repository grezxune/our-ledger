import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { ConvexAuthProvider } from "@/components/layout/convex-auth-provider";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: {
    default: "Our Ledger",
    template: "%s | Our Ledger",
  },
  description:
    "A shared-entity finance app for households and businesses with collaborative roles and full visibility.",
  icons: {
    icon: [
      { url: "/branding/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/branding/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/branding/favicon-32x32.png",
    apple: "/branding/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${manrope.variable} font-sans bg-background text-foreground antialiased`}
        suppressHydrationWarning
      >
        <ConvexAuthProvider>{children}</ConvexAuthProvider>
      </body>
    </html>
  );
}
