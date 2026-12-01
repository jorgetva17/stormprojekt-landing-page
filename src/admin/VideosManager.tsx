import React, { useState, useRef } from 'react';
import {
  Video,
  Upload,
  Link2,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Play,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { supabase, VIDEO_BUCKET } from '../lib/supabase';
import {
  MediaVideoItem,
  MediaSourceType,
  detectMediaSourceType,
  extractYouTubeId,
} from '../types/content';

interface VideosManagerProps {
  mediaItems: MediaVideoItem[];
  onChanged: () => Promise<void>;
}

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB

const CARD_BG_PRESETS = [
  { label: 'Azul Palco', value: 'from-blue-900 via-indigo-950 to-slate-950' },
  { label: 'Âmbar Jazz', value: 'from-amber-950 via-stone-900 to-black' },
  { label: 'Púrpura Neon', value: 'from-purple-950 via-slate-900 to-black' },
  { label: 'Esmeralda Groove', value: 'from-emerald-950 via-teal-900 to-black' },
  { label: 'Ciano Elétrico', value: 'from-cyan-950 via-slate-900 to-black' },
  { label: 'Rosa Show', value: 'from-rose-950 via-purple-950 to-black' },
];

export const VideosManager: React.FC<VideosManagerProps> = ({ mediaItems, onChanged }) => {
  const [inputMode, setInputMode] = useState<'upload' | 'link'>('upload');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Show Realizado');
  const [caption, setCaption] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [tag, setTag] = useState('#StormProjekt #ShowAoVivo');
  const [imageBg, setImageBg] = useState(CARD_BG_PRESETS[0].value);
  const [mediaType, setMediaType] = useState<'video' | 'photo'>('video');
  const [externalUrl, setExternalUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  const resetForm = () => {
    setTitle('');
    setCategory('Show Realizado');
    setCaption('');
    setEventDate('');
    setTag('#StormProjekt #ShowAoVivo');
    setExternalUrl('');
    setVideoFile(null);
    setThumbFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (thumbInputRef.current) thumbInputRef.current.value = '';
  };

  const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFeedback({
        type: 'err',
        text: 'O arquivo ultrapassa o limite de 50 MB. Para vídeos maiores, suba no YouTube e cole o link na aba "Link Externo".',
      });
      e.target.value = '';
      return;
    }
    setFeedback(null);
    setVideoFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setFeedback(null);

    if (inputMode === 'upload' && !videoFile) {
      setFeedback({ type: 'err', text: 'Selecione um arquivo de vídeo (MP4/WebM) ou foto.' });
      return;
    }
    if (inputMode === 'link' && !externalUrl.trim()) {
      setFeedback({ type: 'err', text: 'Informe o link do YouTube, Instagram Reels ou vídeo.' });
      return;
    }

    setSaving(true);
    try {
      let finalUrl = externalUrl.trim();
      let finalSourceType: MediaSourceType = 'external';
      let storagePath: string | null = null;
      let thumbnailUrl: string | null = null;

      if (inputMode === 'upload' && videoFile) {
        setUploadStatus('Enviando arquivo para o Supabase Storage...');
        const ext = videoFile.name.split('.').pop()?.toLowerCase() || 'mp4';
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const path = `shows/${safeName}`;

        const { error: uploadErr } = await supabase.storage
          .from(VIDEO_BUCKET)
          .upload(path, videoFile, {
            cacheControl: '3600',
            upsert: false,
            contentType: videoFile.type || 'video/mp4',
          });

        if (uploadErr) throw uploadErr;

        const { data: pubData } = supabase.storage.from(VIDEO_BUCKET).getPublicUrl(path);
        finalUrl = pubData.publicUrl;
        storagePath = path;
        finalSourceType = 'upload';
      } else {
        finalSourceType = detectMediaSourceType(finalUrl);
        const ytId = extractYouTubeId(finalUrl);
        if (ytId) {
          thumbnailUrl = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
        }
      }

      // Upload opcional de imagem de capa (thumbnail)
      if (thumbFile) {
        setUploadStatus('Enviando imagem de capa...');
        const ext = thumbFile.name.split('.').pop()?.toLowerCase() || 'jpg';
        const thumbPath = `thumbs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: thumbErr } = await supabase.storage
          .from(VIDEO_BUCKET)
          .upload(thumbPath, thumbFile, {
            cacheControl: '3600',
            upsert: false,
            contentType: thumbFile.type || 'image/jpeg',
          });
        if (!thumbErr) {
          const { data: pubThumb } = supabase.storage.from(VIDEO_BUCKET).getPublicUrl(thumbPath);
          thumbnailUrl = pubThumb.publicUrl;
        }
      }

      setUploadStatus('Salvando registro na galeria...');
      const { error: insertErr } = await supabase.from('media_items').insert({
        type: inputMode === 'upload' && videoFile?.type.startsWith('image/') ? 'photo' : mediaType,
        source_type: finalSourceType,
        title: title.trim(),
        category: category.trim() || 'Show Realizado',
        caption: caption.trim(),
        media_url: finalUrl,
        thumbnail_url: thumbnailUrl,
        storage_path: storagePath,
        event_date: eventDate || null,
        tag: tag.trim() || '#StormProjekt',
        image_bg: imageBg,
        likes: '0',
        comments: '0',
        sort_order: 1,
      });

      if (insertErr) throw insertErr;

      setFeedback({
        type: 'ok',
        text: 'Mídia publicada com sucesso! Já está visível para todos os visitantes na galeria do site.',
      });
      resetForm();
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao enviar mídia.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSaving(false);
      setUploadStatus('');
    }
  };

  const handleDelete = async (item: MediaVideoItem) => {
    if (!supabase) return;
    if (!window.confirm(`Deseja realmente excluir "${item.title}" da galeria?`)) return;

    setDeletingId(item.id);
    setFeedback(null);
    try {
      if (item.storage_path) {
        await supabase.storage.from(VIDEO_BUCKET).remove([item.storage_path]);
      }
      const { error } = await supabase.from('media_items').delete().eq('id', item.id);
      if (error) throw error;
      setFeedback({ type: 'ok', text: 'Vídeo/mídia excluído com sucesso.' });
      await onChanged();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao excluir mídia.';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setDeletingId(null);
    }
  };

  const detectedSourcePreview =
    inputMode === 'link' && externalUrl.trim() ? detectMediaSourceType(externalUrl) : null;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-black text-xl text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-pink-400" />
              Incluir Vídeos de Shows Realizados & Mídia
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Envie vídeos diretamente do seu computador/celular (MP4/WebM até 50 MB) ou cole links do YouTube e Instagram Reels.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex p-1 rounded-xl bg-storm-900 border border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setInputMode('upload')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                inputMode === 'upload'
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Direto (MP4)
            </button>
            <button
              type="button"
              onClick={() => setInputMode('link')}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                inputMode === 'link'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-storm-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              YouTube / Instagram
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-start gap-2 border ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Source Input Box */}
        {inputMode === 'upload' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl border-2 border-dashed border-pink-500/30 bg-pink-500/5 hover:border-pink-400/60 transition-colors">
              <label className="block text-xs font-bold uppercase tracking-wider text-pink-300 mb-2">
                Arquivo de Vídeo (MP4, WebM, MOV — máx. 50 MB) *
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,image/jpeg,image/png,image/webp"
                onChange={handleVideoFileChange}
                className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-pink-600 file:text-white hover:file:bg-pink-500 cursor-pointer"
              />
              {videoFile && (
                <p className="text-[11px] text-emerald-300 mt-2 font-mono">
                  Selecionado: {videoFile.name} ({(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
                </p>
              )}
            </div>

            <div className="p-5 rounded-2xl border border-white/10 bg-storm-900/60">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                Imagem de Capa / Thumbnail (Opcional)
              </label>
              <input
                ref={thumbInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white/10 file:text-white hover:file:bg-white/20 cursor-pointer"
              />
              {thumbFile && (
                <p className="text-[11px] text-cyan-300 mt-2 font-mono">Capa: {thumbFile.name}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="p-5 rounded-2xl border border-cyan-500/30 bg-cyan-500/5 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
              URL do Vídeo (YouTube, YouTube Shorts, Instagram Reels ou link MP4) *
            </label>
            <input
              type="url"
              required={inputMode === 'link'}
              placeholder="Ex: https://www.youtube.com/watch?v=... ou https://www.instagram.com/reel/..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
            {detectedSourcePreview && (
              <div className="text-[11px] text-cyan-300 font-mono">
                Origem detectada:{' '}
                {detectedSourcePreview === 'youtube'
                  ? 'YouTube (reprodução embutida no site + capa automática!)'
                  : detectedSourcePreview === 'instagram'
                  ? 'Instagram (abre o Reel/Post oficial)'
                  : detectedSourcePreview === 'upload'
                  ? 'Vídeo direto MP4/WebM (player integrado no site!)'
                  : 'Link externo'}
              </div>
            )}
          </div>
        )}

        {/* Metadata fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Título do Vídeo / Show *</label>
            <input
              type="text"
              required
              placeholder="Ex: Show Completo no Festival de Rock Fortaleza 2026"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Categoria *</label>
            <input
              type="text"
              required
              placeholder="Ex: Show Realizado, Casamentos, Blues..."
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Tipo de Mídia</label>
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value as 'video' | 'photo')}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="video">Vídeo / Show</option>
              <option value="photo">Foto / Bastidores</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Data do Show (Opcional)</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Fundo do Card</label>
            <select
              value={imageBg}
              onChange={(e) => setImageBg(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white focus:outline-none focus:border-cyan-400"
            >
              {CARD_BG_PRESETS.map((bg) => (
                <option key={bg.label} value={bg.value}>
                  {bg.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Descrição / Legenda *</label>
            <textarea
              required
              rows={2}
              placeholder="Conte sobre esse show, música tocada ou momento especial..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Hashtags</label>
            <input
              type="text"
              placeholder="#StormProjekt #ShowAoVivo"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full p-3 rounded-xl bg-storm-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="text-xs text-cyan-300 font-mono">{uploadStatus}</div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-500 text-white font-display font-extrabold text-xs uppercase tracking-wider shadow-lg hover:opacity-95 disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            <span>{saving ? 'Publicando...' : 'Publicar Vídeo / Mídia'}</span>
          </button>
        </div>
      </form>

      {/* Media List */}
      <div className="space-y-3">
        <h3 className="text-xs font-accent uppercase tracking-widest text-slate-400">
          Vídeos & Mídias Publicadas ({mediaItems.length})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {mediaItems.map((item) => {
            const ytId = extractYouTubeId(item.media_url);
            const previewThumb =
              item.thumbnail_url ||
              (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null);

            return (
              <div
                key={item.id}
                className="glass-panel rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div
                    className={`relative aspect-video bg-gradient-to-br ${item.image_bg} flex items-center justify-center overflow-hidden`}
                  >
                    {item.source_type === 'upload' && item.type === 'video' ? (
                      <video
                        src={item.media_url}
                        poster={previewThumb || undefined}
                        controls
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : previewThumb ? (
                      <img
                        src={previewThumb}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Play className="w-10 h-10 text-white/60" />
                    )}
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-black/75 text-cyan-300 border border-white/10">
                      {item.source_type === 'upload'
                        ? 'Upload MP4'
                        : item.source_type === 'youtube'
                        ? 'YouTube'
                        : 'Instagram / Link'}
                    </span>
                  </div>

                  <div className="p-4 space-y-1">
                    <div className="text-[11px] font-mono text-pink-400">{item.category}</div>
                    <h4 className="font-bold text-white text-sm line-clamp-1">{item.title}</h4>
                    <p className="text-xs text-slate-400 line-clamp-2">{item.caption}</p>
                  </div>
                </div>

                <div className="p-3.5 bg-storm-950/70 border-t border-white/5 flex items-center justify-between gap-2">
                  <a
                    href={item.media_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-cyan-400 hover:underline inline-flex items-center gap-1"
                  >
                    Abrir mídia <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={deletingId === item.id}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold flex items-center gap-1 disabled:opacity-50"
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
            );
          })}
        </div>
      </div>
    </div>
  );
};
