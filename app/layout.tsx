import type { Metadata } from "next";
import SmoothScroll from "@/components/ui/SmoothScroll";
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
      <body>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
