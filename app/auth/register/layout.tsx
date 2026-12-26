import type { Metadata } from "next";
import type { ReactNode } from "react";

const registrationUrl = "https://www.chesscage.com/auth/register";
const shareImageUrl = "https://www.chesscage.com/logo.png";

export const metadata: Metadata = {
  title: "CHESSCAGE – Registrieren",
  description: "Erstelle deinen Account bei CHESSCAGE.",
  openGraph: {
    type: "website",
    url: registrationUrl,
    title: "CHESSCAGE – Registrieren",
    description: "Erstelle deinen Account bei CHESSCAGE.",
    images: [{
      url: shareImageUrl,
      width: 512,
      height: 512,
      alt: "CHESSCAGE",
    }],
  },
};

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
