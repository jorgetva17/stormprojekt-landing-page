import React, { useState, useMemo } from 'react';
import {
  Disc3,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  CheckCircle2,
  Search,
  Star,
  ExternalLink,
  Music,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { RepertoireItem } from '../types/content';

interface RepertoireManagerProps {
  repertoire: RepertoireItem[];
  onChanged: () => Promise<void>;
}

const DEFAULT_GENRES = [
  'Rock Internacional',
  'Rock Nacional',
  'Jazz & Bossa',
  'Blues & Soul',
  'Pop & Grooves',
];

const EMPTY_FORM = {
  title: '',
  artist: '',
  genre: 'Rock Internacional',
  customGenre: '',
  highlight: false,
  spotify_url: '',
};

export const RepertoireManager: React.FC<RepertoireManagerProps> = ({ repertoire, onChanged }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('Todos');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const availableGenres = useMemo(() => {
    const set = new Set<string>(DEFAULT_GENRES);
    repertoire.forEach((s) => set.add(s.genre));
    return Array.from(set);
  }, [repertoire]);

  const filteredSongs = useMemo(() => {
    return repertoire.filter((song) => {
      const matchGenre = genreFilter === 'Todos' || song.genre === genreFilter;
      const matchText =
        song.title.toLowerCase().includes(search.toLowerCase()) ||
        song.artist.toLowerCase().includes(search.toLowerCase());
      return matchGenre && matchText;
    });
  }, [repertoire, search, genreFilter]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (song: RepertoireItem) => {
    setEditingId(song.id);
    const isPreset = availableGenres.includes(song.genre);
    setForm({
      title: song.title,
      artist: song.artist,
      genre: isPreset ? song.genre : '__custom__',
      customGenre: isPreset ? '' : song.genre,
      highlight: song.highlight,
      spotify_url: song.spotify_url || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setFeedback(null);

    const finalGenre =
      form.genre === '__custom__' ? form.customGenre.trim() || 'Outros' : form.genre;

    const payload = {
      title: form.title.trim(),
      artist: form.artist.trim(),
      genre: finalGenre,
      highlight: form.highlight,
      spotify_url: form.spotify_url.trim() || null,
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('repertoire').update(payload).eq('id', editingId);
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Música atualizada no repertório!' });
      } else {
        const { error } = await supabase.from('repertoire').insert(payload);
        if (error) throw error;
        setFeedback({ type: 'ok', text: 'Nova música adicionada ao repertório público!' });
      }
      resetForm();
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao salvar música.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!supabase) return;
    if (!window.confirm('Remover esta música do repertório?')) return;

    setDeletingId(id);
    setFeedback(null);
    try {
      const { error } = await supabase.from('repertoire').delete().eq('id', id);
      if (error) throw error;
      if (editingId === id) resetForm();
      setFeedback({ type: 'ok', text: 'Música removida do repertório.' });
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao excluir música.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Add/Edit Song Form */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-black text-xl text-white flex items-center gap-2">
              <Disc3 className="w-5 h-5 text-cyan-400" />
              {editingId ? 'Editar Música do Repertório' : 'Adicionar Música ao Repertório'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Todas as músicas cadastradas ficam disponíveis para os visitantes montarem seu setlist.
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Nome da Música *</label>
            <input
              type="text"
              required
              placeholder="Ex: Stairway to Heaven"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Artista / Banda *</label>
            <input
              type="text"
              required
              placeholder="Ex: Led Zeppelin"
              value={form.artist}
              onChange={(e) => setForm({ ...form, artist: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Gênero / Categoria *</label>
            <select
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {availableGenres.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
              <option value="__custom__">+ Criar Novo Gênero...</option>
            </select>
          </div>

          {form.genre === '__custom__' ? (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Nome do Novo Gênero *</label>
              <input
                type="text"
                required
                placeholder="Ex: MPB Clássica"
                value={form.customGenre}
                onChange={(e) => setForm({ ...form, customGenre: e.target.value })}
                className="w-full p-3 rounded-xl bg-storm-900 border border-cyan-400/50 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <label className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 flex items-center gap-2.5 cursor-pointer hover:border-amber-400/50">
                <input
                  type="checkbox"
                  checked={form.highlight}
                  onChange={(e) => setForm({ ...form, highlight: e.target.checked })}
                  className="w-4 h-4 accent-amber-400"
                />
                <span className="text-xs font-semibold text-amber-300 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  Destacar como "Hit"
                </span>
              </label>
            </div>
          )}

          <div className="md:col-span-2 lg:col-span-4">
            <label className="block text-xs text-slate-400 mb-1 flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-emerald-400" />
              Link da Música no Spotify (Opcional)
            </label>
            <input
              type="url"
              placeholder="Ex: https://open.spotify.com/track/..."
              value={form.spotify_url}
              onChange={(e) => setForm({ ...form, spotify_url: e.target.value })}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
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
            <span>{editingId ? 'Salvar Alterações' : 'Adicionar Música'}</span>
          </button>
        </div>
      </form>

      {/* Filter & List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filtrar repertório..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-storm-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {['Todos', ...availableGenres].map((g) => (
              <button
                key={g}
                onClick={() => setGenreFilter(g)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  genreFilter === g
                    ? 'bg-cyan-500 text-storm-950'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredSongs.map((song) => (
            <div
              key={song.id}
              className="glass-panel p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-white text-sm truncate">{song.title}</span>
                  {song.highlight && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 shrink-0">
                      Hit
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-400 truncate">
                  {song.artist} • <span className="text-cyan-400/90 font-mono text-[11px]">{song.genre}</span>
                </div>
                {song.spotify_url && (
                  <a
                    href={song.spotify_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 mt-1"
                  >
                    <Music className="w-3 h-3" />
                    <span>Ouvir no Spotify</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleEdit(song)}
                  className="p-2 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300"
                  title="Editar"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(song.id)}
                  disabled={deletingId === song.id}
                  className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 disabled:opacity-50"
                  title="Excluir"
                >
                  {deletingId === song.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
