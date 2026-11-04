import { JetBrains_Mono, Onest, Unbounded } from "next/font/google";
import { cn } from "@/lib/utils";

export const display = Unbounded({
  subsets: ["cyrillic", "latin"],
  variable: "--font-display",
  display: "swap",
});

export const sans = Onest({
  subsets: ["cyrillic", "latin"],
  variable: "--font-sans",
  display: "swap",
});

export const mono = JetBrains_Mono({
  subsets: ["cyrillic", "latin"],
  variable: "--font-mono",
  display: "swap",
});

export const fontClassName = cn(
  display.variable,
  sans.variable,
  mono.variable,
);
