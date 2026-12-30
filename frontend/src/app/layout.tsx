import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Social Manager',
  description: 'Gestión multiempresa de contenido y redes sociales con IA',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}
