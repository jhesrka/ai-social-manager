'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

interface SettingStatusItem {
  key: string;
  configured: boolean;
  source: 'database' | 'env' | 'missing';
}

interface SocialAccount {
  id: string;
  provider: 'FACEBOOK' | 'INSTAGRAM' | 'TIKTOK';
  externalAccountId: string;
  name: string;
  status: string;
}

const GROUPS = [
  {
    title: 'OpenAI API',
    keys: [
      'OPENAI_API_KEY',
      'OPENAI_TEXT_MODEL',
      'OPENAI_IMAGE_MODEL',
      'OPENAI_REALTIME_MODEL',
    ],
  },
  {
    title: 'Cloudflare R2 (Almacenamiento)',
    keys: [
      'R2_ACCOUNT_ID',
      'R2_ACCESS_KEY_ID',
      'R2_SECRET_ACCESS_KEY',
      'R2_BUCKET',
      'R2_PUBLIC_URL',
    ],
  },
  {
    title: 'Upstash QStash (Cola y programación)',
    keys: [
      'QSTASH_URL',
      'QSTASH_TOKEN',
      'QSTASH_CURRENT_SIGNING_KEY',
      'QSTASH_NEXT_SIGNING_KEY',
    ],
  },
  {
    title: 'Meta for Developers (Facebook e Instagram)',
    keys: ['META_APP_ID', 'META_APP_SECRET'],
  },
  {
    title: 'TikTok for Developers',
    keys: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'],
  },
];

export default function SettingsPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [statuses, setStatuses] = useState<Record<string, SettingStatusItem>>(
    {},
  );
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [message, setMessage] = useState('');

  const [provider, setProvider] = useState<'FACEBOOK' | 'INSTAGRAM' | 'TIKTOK'>(
    'FACEBOOK',
  );
  const [accountName, setAccountName] = useState('');
  const [externalId, setExternalId] = useState('');
  const [accessToken, setAccessToken] = useState('');

  const loadStatus = () => {
    apiFetch<{ keys: SettingStatusItem[] }>('/settings/status')
      .then((res) => {
        const map: Record<string, SettingStatusItem> = {};
        res.keys.forEach((item) => (map[item.key] = item));
        setStatuses(map);
      })
      .catch(() =>
        setMessage('Inicia sesión para ver y editar la configuración.'),
      );
  };

  const loadAccounts = (bizId: string) => {
    if (!bizId) return;
    apiFetch<SocialAccount[]>(`/businesses/${bizId}/social/accounts`)
      .then(setAccounts)
      .catch(() => {});
  };

  useEffect(() => {
    const saved = localStorage.getItem('asm_active_business') || '';
    setActiveBusinessId(saved);
    loadStatus();
    apiFetch<Business[]>('/businesses')
      .then((list) => {
        setBusinesses(list);
        const target = saved || list[0]?.id || '';
        if (target) {
          setActiveBusinessId(target);
          loadAccounts(target);
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await apiFetch<{ updated: string[] }>('/settings', {
        method: 'PATCH',
        body: JSON.stringify({ values: draft }),
      });
      setDraft({});
      setMessage(
        res.updated.length
          ? `Guardadas y cifradas: ${res.updated.join(', ')}`
          : 'No ingresaste valores nuevos.',
      );
      loadStatus();
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Error al guardar configuración',
      );
    }
  };

  const handleConnectSocial = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeBusinessId) return;
    setMessage('');
    try {
      await apiFetch(`/businesses/${activeBusinessId}/social/accounts`, {
        method: 'POST',
        body: JSON.stringify({
          provider,
          name: accountName,
          externalAccountId: externalId,
          accessToken,
        }),
      });
      setAccountName('');
      setExternalId('');
      setAccessToken('');
      setMessage('Cuenta social conectada con token cifrado.');
      loadAccounts(activeBusinessId);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Error al conectar cuenta',
      );
    }
  };

  const handleDisconnect = async (id: string) => {
    await apiFetch(`/businesses/${activeBusinessId}/social/accounts/${id}`, {
      method: 'DELETE',
    });
    loadAccounts(activeBusinessId);
  };

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={(id) => {
        setActiveBusinessId(id);
        localStorage.setItem('asm_active_business', id);
        loadAccounts(id);
      }}
    >
      <div className="max-w-5xl space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">
            Configuración e Integraciones
          </h2>
          <p className="text-sm text-slate-400">
            Todas las claves y tokens se cifran con AES-256-GCM en el backend y
            nunca se muestran en el navegador.
          </p>
        </div>

        {message && (
          <div className="rounded-lg border border-indigo-700/60 bg-indigo-950/40 px-4 py-2 text-sm text-indigo-200">
            {message}
          </div>
        )}

        <section className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-4">
          <h3 className="text-base font-medium">
            Redes sociales del negocio activo
          </h3>
          <form
            onSubmit={handleConnectSocial}
            className="grid grid-cols-1 md:grid-cols-2 gap-3"
          >
            <select
              value={provider}
              onChange={(e) =>
                setProvider(
                  e.target.value as 'FACEBOOK' | 'INSTAGRAM' | 'TIKTOK',
                )
              }
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            >
              <option value="FACEBOOK">Facebook (Página)</option>
              <option value="INSTAGRAM">Instagram (Business / Creator)</option>
              <option value="TIKTOK">TikTok</option>
            </select>
            <input
              required
              placeholder="Nombre visible de la cuenta"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value)}
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="ID externo de la página o cuenta"
              value={externalId}
              onChange={(e) => setExternalId(e.target.value)}
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
            <input
              required
              type="password"
              placeholder="Token de acceso (se guarda cifrado)"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              className="rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
            />
            <div className="md:col-span-2 flex justify-end">
              <button
                disabled={!activeBusinessId}
                className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-4 py-2 text-sm font-medium"
              >
                Conectar cuenta
              </button>
            </div>
          </form>

          <div className="space-y-2 pt-2">
            {accounts.length === 0 && (
              <p className="text-xs text-slate-500">
                No hay redes conectadas para este negocio.
              </p>
            )}
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium">{acc.name}</span>{' '}
                  <span className="text-xs text-indigo-300">
                    ({acc.provider})
                  </span>
                  <p className="text-xs text-slate-500">
                    ID: {acc.externalAccountId} · Estado: {acc.status}
                  </p>
                </div>
                <button
                  onClick={() => handleDisconnect(acc.id)}
                  className="rounded bg-rose-700/80 hover:bg-rose-600 px-3 py-1 text-xs"
                >
                  Desconectar
                </button>
              </div>
            ))}
          </div>
        </section>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          {GROUPS.map((group) => (
            <section
              key={group.title}
              className="rounded-xl border border-slate-800 bg-[#0f1629] p-5 space-y-3"
            >
              <h3 className="text-base font-medium">{group.title}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {group.keys.map((key) => {
                  const st = statuses[key];
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-mono">{key}</span>
                        <span
                          className={
                            st?.configured
                              ? 'text-emerald-400'
                              : 'text-amber-400'
                          }
                        >
                          {st?.configured
                            ? `Configurada (${st.source})`
                            : 'Pendiente'}
                        </span>
                      </div>
                      <input
                        type="password"
                        placeholder="Escribe para actualizar…"
                        value={draft[key] || ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            [key]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2 text-sm"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <div className="flex justify-end">
            <button className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-sm font-medium">
              Guardar configuración cifrada
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
