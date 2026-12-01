import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ShowItem, formatShowDateParts } from '../types/content';

interface ShowsManagerProps {
  shows: ShowItem[];
  onChanged: () => Promise<void>;
}

const EMPTY_FORM = {
  event_date: new Date().toISOString().slice(0, 10),
  title: '',
  venue: '',
  city: '',
  type: 'Público' as ShowItem['type'],
  status: 'Confirmado' as ShowItem['status'],
  ticket_or_info_url: '',
};

export const ShowsManager: React.FC<ShowsManagerProps> = ({ shows, onChanged }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (show: ShowItem) => {
    setEditingId(show.id);
    setForm({
      event_date: show.event_date,
      title: show.title,
      venue: show.venue,
      city: show.city,
      type: show.type,
      status: show.status,
      ticket_or_info_url: show.ticket_or_info_url || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);

    const payload = {
      event_date: form.event_date,
      title: form.title.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      type: form.type,
      status: form.status,
      ticket_or_info_url: form.ticket_or_info_url.trim() || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('shows').update(payload).eq('id', editingId);
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Show atualizado com sucesso na agenda!' });
      } else {
        const { error } = await supabase.from('shows').insert(payload);
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Novo show cadastrado na agenda pública!' });
      }
      resetForm();
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar show.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm('Deseja realmente excluir este show da agenda?')) return;

    setDeletingId(id);
    setFeedback(null);
    try {
      const { error } = await supabase.from('shows').delete().eq('id', id);
      if (error) throw error;
      if (editingId === id) resetForm();
      setFeedback({ type: 'ok', text: 'Show removido da agenda.' });
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao excluir show.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-xl text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              {editingId ? 'Editar Show da Agenda' : 'Cadastrar Novo Show'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Os shows cadastrados aparecem automaticamente na seção Agenda do site público.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-slate-300 flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cancelar Edição
            </button>
          )}
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Data do Show *</label>
            <input
              type="date"
              required
              value={form.event_date}
              onChange={(e) => setForm({ ...form, event_date: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Título / Nome do Evento *</label>
            <input
              type="text"
              required
              placeholder="Ex: Festival Storm Rock & Blues"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Local / Palco *</label>
            <input
              type="text"
              required
              placeholder="Ex: Arena Dragão do Mar"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Cidade / Estado *</label>
            <input
              type="text"
              required
              placeholder="Ex: Fortaleza - CE"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Tipo de Evento *</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as ShowItem['type'] })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Público">Público (Aberto)</option>
              <option value="Privado (Fechado)">Privado (Fechado)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Status *</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ShowItem['status'] })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Confirmado">Confirmado</option>
              <option value="Ingressos Abertos">Ingressos Abertos</option>
              <option value="Data Fechada">Data Fechada</option>
              <option value="Realizado">Realizado</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">
              Link de Ingressos ou Informações (Opcional)
            </label>
            <input
              type="url"
              placeholder="https://www.instagram.com/stormprojekt ou link da bilheteria"
              value={form.ticket_or_info_url}
              onChange={(e) => setForm({ ...form, ticket_or_info_url: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-storm-cyan to-blue-500 text-storm-950 font-display font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/20 hover:opacity-95 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : editingId ? (
              <Save className="w-4 h-4" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>{editingId ? 'Salvar Alterações' : 'Adicionar à Agenda'}</span>
          </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-3">
        <h3 className="text-xs font-accent uppercase tracking-widest text-slate-400">
          Shows Cadastrados ({shows.length})
        </h3>

        {shows.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center text-slate-400 text-sm border border-white/5">
            Nenhum show cadastrado ainda. Use o formulário acima para publicar a primeira data.
          </div>
        ) : (
          shows.map((show) => {
            const { day, month, year } = formatShowDateParts(show.event_date);
            return (
              <div
                key={show.id}
                className="glass-panel p-4 sm:p-5 rounded-2xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-storm-900 border border-white/10 flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-cyan-400">{month}</span>
                    <span className="text-lg font-black text-white leading-none">{day}</span>
                    <span className="text-[10px] text-slate-500">{year}</span>
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          show.type === 'Privado (Fechado)'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}
                      >
                        {show.type}
                      </span>
                      <span className="text-[11px] font-mono text-amber-300">{show.status}</span>
                    </div>
                    <div className="font-bold text-white text-sm sm:text-base">{show.title}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      <span>
                        {show.venue} • {show.city}
                      </span>
                      {show.ticket_or_info_url && (
                        <a
                          href={show.ticket_or_info_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:underline inline-flex items-center gap-0.5 ml-1"
                        >
                          Link <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleEdit(show)}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => handleDelete(show.id)}
                    disabled={deletingId === show.id}
                    className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    {deletingId === show.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Excluir
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
