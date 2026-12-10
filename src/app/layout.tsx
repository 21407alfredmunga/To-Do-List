import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "To-Do List", template: "%s · To-Do List" },
  description: "A simple home for your lists and everyday tasks.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
