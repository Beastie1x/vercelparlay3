export const metadata = {
  title: 'Parlay Builder',
  description: 'One-stop parlay builder (Mock Mode ready)'
}

import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
