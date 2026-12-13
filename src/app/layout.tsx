import type { Metadata } from "next";
import "./globals.css";
import "./talentree.css";

export const metadata: Metadata = {
  title: "Talentree | Free skill exchange",
  description:
    "Teach what you know. Learn what you love. Find a partner and exchange skills for free.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
