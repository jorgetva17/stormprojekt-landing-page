import React, { useState } from 'react';
import {
  Music4,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { RhythmItem } from '../types/content';

interface RhythmsManagerProps {
  rhythms: RhythmItem[];
  onChanged: () => Promise<void>;
}

const ICON_PRESETS = ['🎸', '🎷', '⚡', '🥁', '🎹', '🎺', '🎤', '🎻', '🔥', '🎵'];

const GRADIENT_PRESETS = [
  {
    label: 'Ciano Elétrico',
    value: 'from-cyan-500/20 via-blue-600/20 to-transparent border-cyan-500/40',
  },
  {
    label: 'Dourado Jazz',
    value: 'from-amber-500/20 via-yellow-600/20 to-transparent border-amber-500/40',
  },
  {
    label: 'Púrpura Blues',
    value: 'from-purple-500/20 via-pink-600/20 to-transparent border-purple-500/40',
  },
  {
    label: 'Esmeralda Groove',
    value: 'from-emerald-500/20 via-teal-600/20 to-transparent border-emerald-500/40',
  },
  {
    label: 'Vermelho Rock',
    value: 'from-rose-500/20 via-red-600/20 to-transparent border-rose-500/40',
  },
];

const EMPTY_FORM = {
  name: '',
  badge: '',
  icon: '🎸',
  gradient: GRADIENT_PRESETS[0].value,
  description: '',
  artistsText: '',
  idealForText: '',
  sort_order: 1,
};

function makeSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `ritmo-${Date.now()}`
  );
}

export const RhythmsManager: React.FC<RhythmsManagerProps> = ({ rhythms, onChanged }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, sort_order: rhythms.length + 1 });
    setEditingId(null);
  };

  const handleEdit = (item: RhythmItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      badge: item.badge,
      icon: item.icon,
      gradient: item.gradient,
      description: item.description,
      artistsText: item.artists_influences.join(', '),
      idealForText: item.ideal_for.join(', '),
      sort_order: item.sort_order,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);

    const artists = form.artistsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const idealFor = form.idealForText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      badge: form.badge.trim() || 'Estilo Musical',
      icon: form.icon || '🎸',
      gradient: form.gradient,
      description: form.description.trim(),
      artists_influences: artists,
      ideal_for: idealFor,
      sort_order: Number(form.sort_order) || 1,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('rhythms').update(payload).eq('id', editingId);
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Ritmo atualizado com sucesso!' });
      } else {
        const slug = `${makeSlug(form.name)}-${Math.floor(Math.random() * 900 + 100)}`;
        const { error } = await supabase.from('rhythms').insert({ ...payload, slug });
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Novo ritmo publicado na landing page!' });
      }
      resetForm();
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar ritmo.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm('Deseja realmente excluir este ritmo?')) return;

    setDeletingId(id);
    setFeedback(null);
    try {
      const { error } = await supabase.from('rhythms').delete().eq('id', id);
      if (error) throw error;
      if (editingId === id) resetForm();
      setFeedback({ type: 'ok', text: 'Ritmo removido.' });
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao excluir ritmo.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-xl text-white flex items-center gap-2">
              <Music4 className="w-5 h-5 text-cyan-400" />
              {editingId ? 'Editar Ritmo / Estilo' : 'Cadastrar Novo Ritmo'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Personalize os estilos musicais, influências e ocasiões exibidas na seção Ritmos.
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
          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Nome do Ritmo / Estilo *</label>
            <input
              type="text"
              required
              placeholder="Ex: MPB & Bossa Nova Contemporânea"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Selo / Chamada Curta *</label>
            <input
              type="text"
              required
              placeholder="Ex: Brasilidade & Classe"
              value={form.badge}
              onChange={(e) => setForm({ ...form, badge: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Ícone Musical</label>
            <div className="flex flex-wrap gap-1.5">
              {ICON_PRESETS.map((ic) => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setForm({ ...form, icon: ic })}
                  className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center border transition-all ${
                    form.icon === ic
                      ? 'bg-cyan-500/20 border-cyan-400 scale-105'
                      : 'bg-storm-900 border-white/10 hover:border-white/30'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Cor do Destaque</label>
            <select
              value={form.gradient}
              onChange={(e) => setForm({ ...form, gradient: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {GRADIENT_PRESETS.map((g) => (
                <option key={g.label} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Ordem de Exibição</label>
            <input
              type="number"
              min={1}
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value, 10) || 1 })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs text-slate-400 mb-1">Descrição do Estilo *</label>
            <textarea
              required
              rows={3}
              placeholder="Descreva a pegada, instrumentos e energia deste ritmo..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">
              Artistas & Influências (separe por vírgula)
            </label>
            <input
              type="text"
              placeholder="Ex: Djavan, Tom Jobim, Elis Regina, Seu Jorge"
              value={form.artistsText}
              onChange={(e) => setForm({ ...form, artistsText: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Ideal Para (separe por vírgula)
            </label>
            <input
              type="text"
              placeholder="Ex: Coquetéis, Casamentos, Jantares"
              value={form.idealForText}
              onChange={(e) => setForm({ ...form, idealForText: e.target.value })}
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
            <span>{editingId ? 'Salvar Alterações' : 'Adicionar Ritmo'}</span>
          </button>
        </div>
      </form>

      {/* List */}
      <div className="space-y-3">
        <h3 className="text-xs font-accent uppercase tracking-widest text-slate-400">
          Ritmos Cadastrados ({rhythms.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rhythms.map((item) => (
            <div
              key={item.id}
              className="glass-panel p-5 rounded-2xl border border-white/10 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <span className="text-[10px] uppercase font-accent text-cyan-400 font-bold">
                        Ordem #{item.sort_order} • {item.badge}
                      </span>
                      <h4 className="font-bold text-white text-base">{item.name}</h4>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-300 line-clamp-3 mb-3">{item.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.artists_influences.slice(0, 5).map((a, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white/5 text-[11px] text-slate-300"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5">
                <button
                  onClick={() => handleEdit(item)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-slate-200 hover:text-cyan-300 text-xs font-semibold flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
                >
                  {deletingId === item.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
