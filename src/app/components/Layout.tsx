import type { Metadata } from 'next';
import '../styles/index.css';

export const metadata: Metadata = {
  title: 'projeto_tcc',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
