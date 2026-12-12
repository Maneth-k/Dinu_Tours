import type { Metadata } from "next";
import { Inter, Montserrat, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "@/context/AppStateContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFabAndModal } from "@/components/layout/WhatsAppFabAndModal";
import { SplashScreen } from "@/components/layout/SplashScreen";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["800", "900"],
});

export const metadata: Metadata = {
  title: "Dinu Tours — Sri Lanka Travel & Rentals Wireframe",
  description:
    "Interactive wireframe prototype for custom Sri Lanka trip packages, self-drive scooter/tuk-tuk rentals, and 3D fleet showcase.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${inter.variable} ${montserrat.variable} h-full antialiased`}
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
