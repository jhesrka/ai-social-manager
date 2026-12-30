'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

export default function BusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [tone, setTone] = useState('');
  const [status, setStatus] = useState('');

  const load = () => {
    apiFetch<Business[]>('/businesses')
      .then(setBusinesses)
      .catch(() => setStatus('Conecta el backend e inicia sesión para listar negocios.'));
  };

  useEffect(() => {
    setActiveBusinessId(localStorage.getItem('asm_active_business') || '');
    load();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('');
    try {
      await apiFetch<Business>('/businesses', {
        method: 'POST',
        body: JSON.stringify({ name, category, description, tone }),
      });
      setName('');
      setCategory('');
      setDescription('');
      setTone('');
      setStatus('Negocio creado correctamente.');
      load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Error al crear negocio');
    }
  };

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={(id) => {
        setActiveBusinessId(id);
        localStorage.setItem('asm_active_business', id);
      }}
    >
      <div className="max-w-4xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Mis negocios</h2>
          <p className="text-sm text-slate-400">
            Cada negocio mantiene marca, memoria, activos y cuentas sociales aisladas por{' '}
            <code className="text-indigo-300">business_id</code>.
          </p>
        </div>

        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Nombre comercial"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
          <input
            placeholder="Categoría (ej. Restaurante, Tecnología)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
          <input
            placeholder="Tono de comunicación"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
          <input
            placeholder="Descripción breve"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
          />
          <div className="md:col-span-2 flex items-center justify-between">
            <span className="text-xs text-slate-400">{status}</span>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium"
            >
              Crear negocio
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {businesses.map((b) => (
            <div
              key={b.id}
              className="rounded-xl border border-slate-800 bg-[#0f1629] p-4 space-y-1"
            >
              <h3 className="font-medium text-white">{b.name}</h3>
              <p className="text-xs text-indigo-300">{b.category || 'Sin categoría'}</p>
              <p className="text-sm text-slate-400">
                {b.description || 'Sin descripción'}
              </p>
              <p className="text-xs text-slate-500 pt-2">
                Zona horaria: {b.timezone} · Activos: {b._count?.assets ?? 0}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
