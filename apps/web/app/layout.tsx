import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Filler — Voice inference, in flow',
  description:
    'Upload audio for local CPU speech transcription with priority scheduling, worker health, retries, and measured inference latency.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
