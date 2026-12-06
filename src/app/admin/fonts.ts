import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  display: "swap",
});
const mono = JetBrains_Mono({
  variable: "--font-admin-mono",
  subsets: ["latin"],
  display: "swap",
});

export const adminFonts = `${grotesk.variable} ${mono.variable}`;
