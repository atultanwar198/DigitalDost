import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigitalDost — a little more on top of things",
  description: "A simple, private place to keep your reminders.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
