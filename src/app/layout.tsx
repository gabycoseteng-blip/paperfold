import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Paperfold Co. — Birthday Card Tracker',
  description: 'Track birthdays, plan cards, and never miss a celebration.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
