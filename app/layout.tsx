import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vivaan & Kavya | Wedding Invitation",
  description: "Join the Jhunjhunwala family for Vivaan and Kavya's wedding celebrations in Jaipur, 18–20 February 2027.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/panna/bg-lake.webp" as="image" />
        <link rel="preload" href="/panna/seal-vk-v1.webp" as="image" />
      </head>
      <body>{children}</body>
    </html>
  );
}
