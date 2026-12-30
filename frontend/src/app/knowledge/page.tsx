'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

interface Product {
  id: string;
  name: string;
  description?: string | null;
  price?: string | null;
  promotion?: string | null;
}

interface Guideline {
  id: string;
  version: number;
  title: string;
  content: string;
  isActive: boolean;
}

interface Preference {
  id: string;
  scope: string;
  status: 'TEMPORARY' | 'PROPOSED' | 'CONFIRMED' | 'REJECTED';
  rule: string;
  version: number;
}

interface KnowledgeOverview {
  products: Product[];
  guidelines: Guideline[];
  preferences: Preference[];
}

export default function KnowledgePage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [data, setData] = useState<KnowledgeOverview>({
    products: [],
    guidelines: [],
    preferences: [],
  });
  const [status, setStatus] = useState('');

  const [productName, setProductName] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [guidelineTitle, setGuidelineTitle] = useState('');
  const [guidelineContent, setGuidelineContent] = useState('');
  const [prefRule, setPrefRule] = useState('');

  const loadKnowledge = (bizId: string) => {
    if (!bizId) return;
    apiFetch<KnowledgeOverview>(`/businesses/${bizId}/knowledge`)
      .then(setData)
      .catch(() => setStatus('Conecta el backend para cargar el conocimiento.'));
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
          loadKnowledge(target);
        }
      })
      .catch(() => setStatus('Conecta el backend para listar negocios.'));
  }, []);

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeBusinessId) return;
    await apiFetch(`/businesses/${activeBusinessId}/knowledge/products`, {
      method: 'POST',
      body: JSON.stringify({
        name: productName,
        price: productPrice ? Number(productPrice) : undefined,
      }),
    });
    setProductName('');
    setProductPrice('');
    loadKnowledge(activeBusinessId);
  };

  const handleAddGuideline = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeBusinessId) return;
    await apiFetch(`/businesses/${activeBusinessId}/knowledge/guidelines`, {
      method: 'POST',
      body: JSON.stringify({ title: guidelineTitle, content: guidelineContent }),
    });
    setGuidelineTitle('');
    setGuidelineContent('');
    loadKnowledge(activeBusinessId);
  };

  const handleAddPreference = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeBusinessId) return;
    await apiFetch(`/businesses/${activeBusinessId}/knowledge/preferences`, {
      method: 'POST',
      body: JSON.stringify({ scope: 'GENERAL', rule: prefRule }),
    });
    setPrefRule('');
    loadKnowledge(activeBusinessId);
  };

  const decidePreference = async (
    id: string,
    nextStatus: 'CONFIRMED' | 'REJECTED',
  ) => {
    await apiFetch(
      `/businesses/${activeBusinessId}/knowledge/preferences/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      },
    );
    loadKnowledge(activeBusinessId);
  };

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={(id) => {
        setActiveBusinessId(id);
        localStorage.setItem('asm_active_business', id);
        loadKnowledge(id);
      }}
    >
      <div className="max-w-5xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Centro de conocimiento</h2>
          <p className="text-sm text-slate-400">
            Instrucciones versionadas, productos y aprendizaje controlado por
            confirmación.
          </p>
        </div>

        {status && (
          <div className="rounded-lg border border-amber-700/60 bg-amber-950/40 px-4 py-2 text-sm text-amber-200">
            {status}
          </div>
        )}

        <section className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-4">
          <h3 className="font-medium">Preferencias aprendidas (requieren confirmación)</h3>
          <form onSubmit={handleAddPreference} className="flex gap-2">
            <input
              required
              placeholder="Ej: No usar fondos demasiado oscuros"
              value={prefRule}
              onChange={(e) => setPrefRule(e.target.value)}
              className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
            <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium">
              Proponer
            </button>
          </form>
          <div className="space-y-2">
            {data.preferences.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm"
              >
                <div>
                  <p className="text-slate-100">{p.rule}</p>
                  <p className="text-xs text-slate-400">
                    Estado: {p.status} · v{p.version}
                  </p>
                </div>
                {p.status === 'PROPOSED' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => decidePreference(p.id, 'CONFIRMED')}
                      className="rounded bg-emerald-600 px-3 py-1 text-xs"
                    >
                      Confirmar
                    </button>
                    <button
                      onClick={() => decidePreference(p.id, 'REJECTED')}
                      className="rounded bg-rose-700 px-3 py-1 text-xs"
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-4">
            <h3 className="font-medium">Instrucciones permanentes</h3>
            <form onSubmit={handleAddGuideline} className="space-y-2">
              <input
                required
                placeholder="Título"
                value={guidelineTitle}
                onChange={(e) => setGuidelineTitle(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="Tono, reglas visuales, qué no inventar..."
                value={guidelineContent}
                onChange={(e) => setGuidelineContent(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium">
                Guardar nueva versión
              </button>
            </form>
            <div className="space-y-2">
              {data.guidelines.map((g) => (
                <div
                  key={g.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm"
                >
                  <p className="font-medium">
                    v{g.version} — {g.title}{' '}
                    {g.isActive && (
                      <span className="text-xs text-emerald-400">(Activa)</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{g.content}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-4">
            <h3 className="font-medium">Productos y servicios</h3>
            <form onSubmit={handleAddProduct} className="flex gap-2">
              <input
                required
                placeholder="Producto o servicio"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                placeholder="Precio"
                value={productPrice}
                onChange={(e) => setProductPrice(e.target.value)}
                className="w-24 rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
              />
              <button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium">
                +
              </button>
            </form>
            <ul className="space-y-2">
              {data.products.map((prod) => (
                <li
                  key={prod.id}
                  className="flex justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm"
                >
                  <span>{prod.name}</span>
                  <span className="text-slate-400">
                    {prod.price ? `$${prod.price}` : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
