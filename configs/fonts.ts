import {
  Fira_Code as FontMono,
  Inter as FontSans,
  Pixelify_Sans,
} from "next/font/google";

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const fontPixel = Pixelify_Sans({
  subsets: ["latin"],
  variable: "--font-pixelify",
});
