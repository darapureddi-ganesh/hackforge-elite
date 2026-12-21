import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'HackForge Elite', description: 'Build evidence-backed hackathon projects.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
