// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Nunito } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { ToastContainer } from "react-toastify";
import ReduxProvider from "../../redux/Providers";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});
// const clientId="311393543346-at89nera887i6v5vsqrcpm818pfgm5ps.apps.googleusercontent.com"
const clientId="172979139331-27uvd57vvp2fro0q9m3tmo0ifcr12a49.apps.googleusercontent.com"
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  icons: [{ rel: "icon", url: "/logomini.png", type: "image/png" }],
  title: "Elder Pet Web",
  description: "Aging Pets. Enduring Love.",
};
// const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${nunito.variable} ${geistSans.variable}`}>
      <body className="antialiased">
        <GoogleOAuthProvider
          clientId={clientId}
        >
          <ReduxProvider>
            <AppProvider>{children}</AppProvider>
            <ToastContainer />
          </ReduxProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
