import "@/styles/globals.css";
import { Metadata, Viewport } from "next";

import { ThemeProvider } from "@/providers/theme";
import Container from "@/components/layout/container";
import { siteConfig } from "@/configs/site";
import { fontSans, fontPixel } from "@/configs/fonts";
import { cn } from "@/utils/cn";
import { AuthenticationProvider } from "@/providers/authentication";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  //antialiased font-pixel

  console.debug("layout main");

  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={cn(
          "min-h-screen text-foreground bg-background font-pixel ",
          fontSans.variable,
          fontPixel.variable,
        )}
      >
        <ThemeProvider
          themeProps={{ attribute: "class", defaultTheme: "dark" }}
        >
          <AuthenticationProvider>
            <div className="relative flex flex-col h-screen bg-zinc-100 dark:bg-zinc-950">
              <Container>
                <main className="custom-scrollbar p-1 flex-grow overflow-auto">
                  {children}
                </main>
              </Container>
            </div>
          </AuthenticationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
