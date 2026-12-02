import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Mikołaj rodzinny 🎄",
  description: "Tajne rodzinne losowanie prezentów"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pl"><body>{children}</body></html>;
}
