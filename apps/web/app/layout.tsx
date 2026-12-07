import type { ReactNode } from 'react';
import { Providers } from './providers';

export const metadata = { title: 'Vereinsmanager' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de">
      <body style={{ margin: 0 }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
