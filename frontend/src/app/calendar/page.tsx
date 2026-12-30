'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

interface Publication {
  id: string;
  title?: string | null;
  caption: string;
  platforms: string[];
  status: string;
  mediaKind: string;
  scheduledFor?: string | null;
}

export default function CalendarPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [publications, setPublications] = useState<Publication[]>([]);
  const [error, setError] = useState('');

  const loadPublications = (bizId: string) => {
    if (!bizId) {
      setPublications([]);
      return;
    }
    apiFetch<Publication[]>(`/businesses/${bizId}/publications`)
      .then((list) => {
        setPublications(list);
        setError('');
      })
      .catch(() =>
        setError('Inicia sesión o conecta el backend para ver publicaciones.'),
      );
  };

  useEffect(() => {
    const saved = localStorage.getItem('asm_active_business') || '';
    setActiveBusinessId(saved);
    apiFetch<Business[]>('/businesses')
      .then((list) => {
        setBusinesses(list);
        const target = saved || list[0]?.id || '';
        if (target) {
          setActiveBusinessId(target);
          loadPublications(target);
        }
      })
      .catch(() =>
        setError('Inicia sesión o conecta el backend para listar negocios.'),
      );
  }, []);

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={(id) => {
        setActiveBusinessId(id);
        localStorage.setItem('asm_active_business', id);
        loadPublications(id);
      }}
    >
      <div className="max-w-5xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Calendario y publicaciones</h2>
          <p className="text-sm text-slate-400">
            Zona horaria inicial: <code className="text-indigo-300">America/Guayaquil</code>{' '}
            (almacenado en UTC). Programación vía Upstash QStash.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-amber-700/60 bg-amber-950/40 px-4 py-2 text-sm text-amber-200">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {publications.length === 0 && !error && (
            <div className="rounded-xl border border-slate-800 bg-[#0f1629] p-6 text-sm text-slate-400">
              Aún no hay publicaciones para este negocio.
            </div>
          )}

          {publications.map((pub) => (
            <div
              key={pub.id}
              className="rounded-xl border border-slate-800 bg-[#0f1629] p-4 flex items-start justify-between gap-4"
            >
              <div className="space-y-1">
                <h3 className="font-medium text-white">
                  {pub.title || 'Publicación sin título'}
                </h3>
                <p className="text-sm text-slate-300 line-clamp-2">
                  {pub.caption}
                </p>
                <p className="text-xs text-slate-500">
                  Tipo: {pub.mediaKind} · Plataformas:{' '}
                  {pub.platforms.join(', ') || '—'}
                </p>
              </div>
              <div className="text-right shrink-0 space-y-1">
                <span className="inline-block rounded-full bg-indigo-950 border border-indigo-700/60 px-2.5 py-0.5 text-xs text-indigo-200">
                  {pub.status}
                </span>
                <p className="text-xs text-slate-400">
                  {pub.scheduledFor
                    ? new Date(pub.scheduledFor).toLocaleString('es-EC', {
                        timeZone: 'America/Guayaquil',
                      })
                    : 'Sin programar'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
