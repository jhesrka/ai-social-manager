'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

export default function DashboardPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('asm_active_business') || '';
    setActiveBusinessId(saved);
    apiFetch<Business[]>('/businesses')
      .then(setBusinesses)
      .catch(() => setError('Inicia sesión o conecta el backend en :4000'));
  }, []);

  const handleSelect = (id: string) => {
    setActiveBusinessId(id);
    localStorage.setItem('asm_active_business', id);
  };

  const active = businesses.find((b) => b.id === activeBusinessId);

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={handleSelect}
    >
      <div className="max-w-5xl space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold">
              {active ? `Dashboard — ${active.name}` : 'Dashboard Global'}
            </h2>
            <p className="text-sm text-slate-400">
              Resumen de negocios, publicaciones y estado de integraciones.
            </p>
          </div>
          <Link
            href="/businesses"
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium transition"
          >
            + Agregar negocio
          </Link>
        </header>

        {error && (
          <div className="rounded-lg border border-amber-700/60 bg-amber-950/40 px-4 py-3 text-sm text-amber-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-800 bg-[#0f1629] p-5">
            <p className="text-xs text-slate-400">Negocios activos</p>
            <p className="mt-2 text-3xl font-semibold">{businesses.length}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0f1629] p-5">
            <p className="text-xs text-slate-400">Publicaciones programadas</p>
            <p className="mt-2 text-3xl font-semibold">0</p>
            <p className="mt-1 text-xs text-slate-500">Disponible en Fase 6</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0f1629] p-5">
            <p className="text-xs text-slate-400">Cuentas conectadas</p>
            <p className="mt-2 text-3xl font-semibold">0</p>
            <p className="mt-1 text-xs text-slate-500">Meta/TikTok en Fases 7–8</p>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-2">
          <h3 className="text-base font-medium">Estado de la infraestructura</h3>
          <ul className="text-sm text-slate-300 space-y-1">
            <li>• Frontend: Next.js + Tailwind (listo para Vercel)</li>
            <li>• Backend: NestJS + TypeScript (listo para Render)</li>
            <li>• Base de datos: PostgreSQL en Neon + Prisma</li>
            <li>• Almacenamiento: Cloudflare R2 (URLs firmadas)</li>
            <li>• Cola / Scheduler: Upstash QStash (Fase 6)</li>
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
