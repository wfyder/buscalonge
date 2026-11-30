import type { Metadata, Viewport } from "next";
import { Inter, Pixelify_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { SITE_CONTENT } from "@/config/site-content";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const pixelify = Pixelify_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-pixelify",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_CONTENT.title} — ${SITE_CONTENT.footer.agency}`,
  description:
    "Deixe aqui a sua história. Projeto transmídia sobre memória familiar, pertencimento e identidade da Agência Encruza.",
  openGraph: {
    title: SITE_CONTENT.title,
    description:
      "Conte a história de uma família. As histórias enviadas aparecem ao vivo no mural.",
    type: "website",
    locale: "pt_BR",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#020202" },
    { media: "(prefers-color-scheme: light)", color: "#020202" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${pixelify.variable}`}>
      <body className="antialiased selection:bg-[#D7DC04] selection:text-[#020202]">
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              background: "#131311",
              color: "#FAFAFA",
              border: "1px solid rgba(215, 220, 4, 0.35)",
              borderRadius: "14px",
              fontFamily: "var(--font-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
