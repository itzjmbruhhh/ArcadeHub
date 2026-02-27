import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import 'animate.css';
import { ResponseLogger } from "@/components/response-logger";
import { ThemeProvider } from "@/components/theme-provider";
import { cookies } from "next/headers";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestId = cookies().get("x-request-id")?.value;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {requestId && <meta name="x-request-id" content={requestId} />}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
        <ResponseLogger />
      </body>
    </html>
  );
}

export const metadata: Metadata = {
        title: "ArcadeHub",
        description: "Explore ArcadeHub: a vibrant gaming platform with diverse mini-games like Tetris, Solitaire & Tic Tac Toe. Enjoy seamless navigation and engaging visuals. Play now and discover trending games!",
        other: { "fc:frame": JSON.stringify({"version":"next","imageUrl":"https://usdozf7pplhxfvrl.public.blob.vercel-storage.com/thumbnail_dbe753f9-968c-42a9-87c5-6489a630345e-Cn3osPWdOBAoF5MRS5egGEHdVWKdPW","button":{"title":"Open with Ohara","action":{"type":"launch_frame","name":"ArcadeHub","url":"https://action-foreign-755.app.ohara.ai","splashImageUrl":"https://usdozf7pplhxfvrl.public.blob.vercel-storage.com/farcaster/splash_images/splash_image1.svg","splashBackgroundColor":"#ffffff"}}}
        ) }
    };
