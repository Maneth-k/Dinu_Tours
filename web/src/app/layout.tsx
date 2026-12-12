import type { Metadata } from "next";
import "./globals.css";
import { archivoBlack, inter, plusJakarta } from "./fonts";
import { AppStateProvider } from "@/context/AppStateContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFabAndModal } from "@/components/layout/WhatsAppFabAndModal";
import { SplashScreen } from "@/components/layout/SplashScreen";

export const metadata: Metadata = {
  title: "Dinu Tours — Sri Lanka Travel & Rentals Wireframe",
  description:
    "Interactive wireframe prototype for custom Sri Lanka trip packages, self-drive scooter/tuk-tuk rentals, and 3D fleet showcase.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${archivoBlack.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-wf-bg text-wf-ink">
        <AppStateProvider>
          <SplashScreen />
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
          <WhatsAppFabAndModal />
        </AppStateProvider>
      </body>
    </html>
  );
}
