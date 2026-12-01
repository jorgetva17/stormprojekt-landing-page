import React, { useState } from 'react';
import {
  Instagram,
  Play,
  Eye,
  ExternalLink,
  Heart,
  MessageCircle,
  Sparkles,
  Video,
  Camera,
  X,
  Calendar,
} from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { MediaVideoItem, extractYouTubeId } from '../types/content';

export const MediaGallery: React.FC = () => {
  const { mediaItems } = useBandData();
  const [selectedFilter, setSelectedFilter] = useState<'Todos' | 'Vídeos' | 'Fotos'>('Todos');
  const [activeVideoModal, setActiveVideoModal] = useState<MediaVideoItem | null>(null);

  const filteredItems = mediaItems.filter((item) => {
    if (selectedFilter === 'Vídeos') return item.type === 'video';
    if (selectedFilter === 'Fotos') return item.type === 'photo';
    return true;
  });

  const canPlayInline = (item: MediaVideoItem) => {
    if (item.source_type === 'upload') return true;
    if (item.source_type === 'youtube' && extractYouTubeId(item.media_url)) return true;
    return false;
  };

  const getCtaLabel = (item: MediaVideoItem) => {
    if (item.source_type === 'upload' && item.type === 'video') return 'Assistir Show Agora';
    if (item.source_type === 'upload' && item.type === 'photo') return 'Ampliar Foto';
    if (item.source_type === 'youtube') return 'Assistir Vídeo (YouTube)';
    if (item.type === 'video') return 'Assistir Vídeo no Instagram';
    return 'Ver Foto no Instagram';
  };

  return (
    <section id="midia" className="py-24 relative overflow-hidden bg-storm-950 border-t border-white/5">
      {/* Background radial spotlight */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-purple-600/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-accent uppercase tracking-widest mb-3">
              <Instagram className="w-3.5 h-3.5 text-pink-400" />
              Shows Realizados, Feed & Reels
            </div>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white tracking-tight">
              MÍDIA & AÇÕES DA BANDA{' '}
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                @STORMPROJEKT
              </span>
            </h2>
            <p className="text-slate-300 text-base sm:text-lg mt-2 max-w-2xl">
              Assista aos vídeos dos shows já realizados diretamente aqui ou explore nossos Reels e bastidores no Instagram oficial.
            </p>
          </div>

          {/* Instagram Follow Badge Card */}
          <a
            href="https://www.instagram.com/stormprojekt"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 p-3.5 rounded-2xl glass-panel border border-pink-500/40 hover:border-pink-400 transition-all shadow-lg hover:scale-105 group shrink-0"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Instagram className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs uppercase font-bold text-pink-400 tracking-wider">
                Siga no Instagram
              </div>
              <div className="text-base font-extrabold text-white flex items-center gap-1">
                @stormprojekt
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-pink-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </div>
          </a>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 mb-8">
          {(['Todos', 'Vídeos', 'Fotos'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                selectedFilter === tab
                  ? 'bg-cyan-500 text-storm-950 shadow-md shadow-cyan-500/20'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {tab === 'Vídeos' && <Video className="w-3.5 h-3.5" />}
              {tab === 'Fotos' && <Camera className="w-3.5 h-3.5" />}
              <span>{tab}</span>
            </button>
          ))}
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const inlinePlayable = canPlayInline(item);
            const ytId = extractYouTubeId(item.media_url);
            const coverImage =
              item.thumbnail_url ||
              (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : null) ||
              (item.source_type === 'upload' && item.type === 'photo' ? item.media_url : null);

            const cardContent = (
              <>
                {/* Media Card Preview */}
                <div
                  className={`relative aspect-[4/3] bg-gradient-to-br ${item.image_bg} p-6 flex flex-col justify-between overflow-hidden`}
                >
                  {coverImage ? (
                    <>
                      <img
                        src={coverImage}
                        alt={item.title}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-storm-950 via-storm-950/60 to-black/30" />
                    </>
                  ) : (
                    <div className="absolute inset-0 opacity-20 flex items-center justify-center pointer-events-none group-hover:scale-110 transition-transform duration-700">
                      <img
                        src="/images/Logo_Stormprojekt.jpg"
                        alt="Storm Projekt"
                        className="w-48 h-48 object-cover rounded-full filter grayscale"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between relative z-10">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-cyan-300 border border-white/15">
                      {item.category}
                    </span>

                    <div
                      className={`w-10 h-10 rounded-full text-white flex items-center justify-center group-hover:scale-110 transition-all shadow-lg ${
                        inlinePlayable
                          ? 'bg-cyan-500 shadow-cyan-500/40'
                          : 'bg-pink-600/90 group-hover:bg-pink-500 shadow-pink-600/30'
                      }`}
                    >
                      {item.type === 'video' ? (
                        <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                      ) : (
                        <Eye className="w-4 h-4 text-white" />
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 space-y-2">
                    <h3 className="text-lg font-bold text-white font-display line-clamp-1 group-hover:text-cyan-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-200 line-clamp-2">{item.caption}</p>

                    <div className="pt-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold shadow-md group-hover:scale-105 transition-all ${
                          inlinePlayable
                            ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-storm-950'
                            : 'bg-gradient-to-r from-pink-600 to-purple-600 text-white'
                        }`}
                      >
                        {inlinePlayable ? (
                          <Play className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Instagram className="w-3.5 h-3.5" />
                        )}
                        <span>{getCtaLabel(item)}</span>
                        {!inlinePlayable && <ExternalLink className="w-3 h-3 ml-0.5" />}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Social Bar */}
                <div className="p-4 bg-storm-950/95 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-4">
                    {item.event_date ? (
                      <span className="flex items-center gap-1.5 text-cyan-300 font-mono text-[11px]">
                        <Calendar className="w-3.5 h-3.5" />
                        {item.event_date.split('-').reverse().join('/')}
                      </span>
                    ) : (
                      <>
                        <span className="flex items-center gap-1.5 group-hover:text-pink-400 transition-colors">
                          <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500" />
                          {item.likes}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5" />
                          {item.comments}
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-[11px] font-mono text-cyan-400/90 flex items-center gap-1">
                    <span>{inlinePlayable ? 'Player HD' : '@stormprojekt'}</span>
                    {!inlinePlayable && (
                      <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                    )}
                  </span>
                </div>
              </>
            );

            if (inlinePlayable) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveVideoModal(item)}
                  className="glass-panel text-left rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-400/70 transition-all duration-300 group flex flex-col hover:shadow-2xl hover:shadow-cyan-950/30 hover:-translate-y-1"
                >
                  {cardContent}
                </button>
              );
            }

            return (
              <a
                key={item.id}
                href={item.media_url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-panel rounded-2xl overflow-hidden border border-white/10 hover:border-pink-500/60 transition-all duration-300 group flex flex-col hover:shadow-2xl hover:shadow-pink-950/30 hover:-translate-y-1"
                title={`Clique para abrir: ${item.title}`}
              >
                {cardContent}
              </a>
            );
          })}
        </div>

        {/* Big Banner CTA for Instagram */}
        <div className="mt-14 p-8 rounded-3xl bg-gradient-to-r from-purple-950/70 via-storm-900 to-cyan-950/70 border border-pink-500/30 text-center relative overflow-hidden shadow-2xl">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-white">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Conteúdo Diário & Novidades
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white font-display">
              Veja Muito Mais Vídeos e Fotos no Nosso Instagram
            </h3>
            <p className="text-slate-300 text-sm sm:text-base">
              Acompanhe os ensaios, novas músicas adicionadas ao repertório, histórias de shows e o dia a dia da banda Storm Projekt.
            </p>
            <div className="pt-2">
              <a
                href="https://www.instagram.com/stormprojekt"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white font-bold text-sm tracking-wide shadow-lg hover:shadow-pink-500/30 hover:scale-105 transition-all"
              >
                <Instagram className="w-5 h-5" />
                <span>Abrir Instagram Oficial @stormprojekt</span>
                <ExternalLink className="w-4 h-4 ml-1" />
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Cinema Video / Photo Lightbox Modal for Uploaded Videos & YouTube Embeds */}
      {activeVideoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
          onClick={() => setActiveVideoModal(null)}
        >
          <div
            className="relative w-full max-w-4xl bg-storm-900 border border-cyan-500/30 rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setActiveVideoModal(null)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/70 text-white hover:text-cyan-400 transition-colors"
              aria-label="Fechar player"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="aspect-video bg-black flex items-center justify-center">
              {activeVideoModal.source_type === 'youtube' ? (
                <iframe
                  src={`https://www.youtube.com/embed/${extractYouTubeId(activeVideoModal.media_url)}?autoplay=1&rel=0`}
                  title={activeVideoModal.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : activeVideoModal.type === 'photo' ? (
                <img
                  src={activeVideoModal.media_url}
                  alt={activeVideoModal.title}
                  className="w-full h-full object-contain"
                />
              ) : (
                <video
                  src={activeVideoModal.media_url}
                  poster={activeVideoModal.thumbnail_url || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full"
                />
              )}
            </div>

            <div className="p-6 bg-storm-950 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-cyan-400 mb-1">
                  {activeVideoModal.category}
                  {activeVideoModal.event_date
                    ? ` • ${activeVideoModal.event_date.split('-').reverse().join('/')}`
                    : ''}
                </div>
                <h3 className="text-xl font-bold text-white font-display">
                  {activeVideoModal.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">{activeVideoModal.caption}</p>
              </div>
              <a
                href="#orcamento"
                onClick={() => setActiveVideoModal(null)}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 text-storm-950 font-bold text-xs uppercase tracking-wider shrink-0 text-center"
              >
                Quero no Meu Evento
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
