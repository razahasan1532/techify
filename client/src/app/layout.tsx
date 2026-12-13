import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Techify | Next-Gen Technical Assessment & Coding Platform',
  description: 'Conduct proctored online assessments with automated PDF question extraction and 5-language code sandboxing.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased font-sans flex flex-col">
        {children}
      </body>
    </html>
  );
}
