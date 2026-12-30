'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Business } from '@/lib/api';

interface AppShellProps {
  children: React.ReactNode;
  businesses: Business[];
  activeBusinessId: string;
  onChangeBusiness: (id: string) => void;
}

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/businesses', label: 'Mis negocios' },
  { href: '/assistant', label: 'Asistente IA' },
  { href: '/knowledge', label: 'Conocimiento' },
  { href: '/calendar', label: 'Calendario' },
  { href: '/settings', label: 'Configuración' },
];

export function AppShell({
  children,
  businesses,
  activeBusinessId,
  onChangeBusiness,
}: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex bg-[#0b0f19] text-slate-100">
      <aside className="w-64 border-r border-slate-800 bg-[#0f1629] p-5 flex flex-col gap-6">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">
            AI Social Manager
          </h1>
          <p className="text-xs text-slate-400">Fase 1 · Multiempresa</p>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wider text-slate-400">
            Negocio activo
          </label>
          <select
            value={activeBusinessId}
            onChange={(e) => onChangeBusiness(e.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Vista global</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  active
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'text-slate-300 hover:bg-slate-800/80'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-800">
          <Link
            href="/login"
            className="block w-full text-center rounded-lg border border-slate-700 hover:bg-slate-800 px-3 py-2 text-xs text-slate-300"
          >
            Iniciar sesión / Cuenta
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}
