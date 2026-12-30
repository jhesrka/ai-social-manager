'use client';

import { FormEvent, useEffect, useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { apiFetch, Business } from '@/lib/api';

interface Message {
  id: string;
  role: string;
  content: string;
}

export default function AssistantPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState('');
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('asm_active_business') || '';
    setActiveBusinessId(saved);
    apiFetch<Business[]>('/businesses')
      .then((list) => {
        setBusinesses(list);
        if (!saved && list[0]?.id) setActiveBusinessId(list[0].id);
      })
      .catch(() => setError('Conecta el backend para usar el asistente.'));
  }, []);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeBusinessId) return;
    const text = input.trim();
    setInput('');
    setError('');
    setMessages((prev) => [
      ...prev,
      { id: `local-${Date.now()}`, role: 'user', content: text },
    ]);
    setLoading(true);
    try {
      const res = await apiFetch<{
        conversationId: string;
        message: Message;
      }>(`/businesses/${activeBusinessId}/ai/chat`, {
        method: 'POST',
        body: JSON.stringify({ conversationId, message: text }),
      });
      setConversationId(res.conversationId);
      setMessages((prev) => [...prev, res.message]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar mensaje');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      businesses={businesses}
      activeBusinessId={activeBusinessId}
      onChangeBusiness={(id) => {
        setActiveBusinessId(id);
        setConversationId(undefined);
        setMessages([]);
        localStorage.setItem('asm_active_business', id);
      }}
    >
      <div className="max-w-4xl flex flex-col h-[calc(100vh-4rem)] gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Asistente IA</h2>
          <p className="text-sm text-slate-400">
            Responde usando únicamente el contexto, productos y preferencias confirmadas del negocio activo.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-amber-700/60 bg-amber-950/40 px-4 py-2 text-sm text-amber-200">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-auto rounded-xl border border-slate-800 bg-[#0f1629] p-4 space-y-3">
          {messages.length === 0 && (
            <p className="text-sm text-slate-500">
              Escribe una solicitud (ej: &quot;Prepara un copy promocional para este viernes con hashtags&quot;).
            </p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-auto bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-100'
              }`}
            >
              {m.content}
            </div>
          ))}
          {loading && <p className="text-xs text-slate-400">Generando respuesta…</p>}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribe tu mensaje para el asistente…"
            className="flex-1 rounded-lg bg-slate-900 border border-slate-700 px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500"
          />
          <button
            disabled={loading || !activeBusinessId}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 text-sm font-medium"
          >
            Enviar
          </button>
        </form>
      </div>
    </AppShell>
  );
}
