import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
export const metadata: Metadata = { title: "SWARM-Aerator | Monitoring System", description: "Sistem monitoring kualitas air dan kontrol aerator berbasis Firebase." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body><AuthProvider>{children}</AuthProvider></body></html>; }
