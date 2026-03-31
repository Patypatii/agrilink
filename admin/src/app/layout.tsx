import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeProvider } from "@/components/ThemeContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AgriLink AI | Admin Dashboard",
  description: "Management portal for AgriLink AI platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth" suppressHydrationWarning data-scroll-behavior="smooth">
      <body className={`${inter.className} h-full bg-[var(--background)] text-[var(--foreground)] antialiased transition-colors duration-300`}>
        <ThemeProvider>
          <div className="flex h-full overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto bg-[var(--background)]/50">
              <div className="mx-auto max-w-7xl p-8">
                {children}
              </div>
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
