import React, { useState, useEffect, useCallback } from 'react';
import {
  Calendar,
  Music4,
  Disc3,
  Video,
  LogOut,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Zap,
  Loader2,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ShowItem, RhythmItem, RepertoireItem, MediaVideoItem } from '../types/content';
import { ShowsManager } from './ShowsManager';
import { RhythmsManager } from './RhythmsManager';
import { RepertoireManager } from './RepertoireManager';
import { VideosManager } from './VideosManager';

interface AdminDashboardProps {
  adminEmail: string;
  onLogout: () => Promise<void>;
}

type AdminTab = 'shows' | 'rhythms' | 'repertoire' | 'videos';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ adminEmail, onLogout }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('shows');
  const [shows, setShows] = useState<ShowItem[]>([]);
  const [rhythms, setRhythms] = useState<RhythmItem[]>([]);
  const [repertoire, setRepertoire] = useState<RepertoireItem[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaVideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const [showsRes, rhythmsRes, repRes, mediaRes] = await Promise.all([
        supabase.from('shows').select('*').order('event_date', { ascending: true }),
        supabase.from('rhythms').select('*').order('sort_order', { ascending: true }),
        supabase.from('repertoire').select('*').order('created_at', { ascending: false }),
        supabase
          .from('media_items')
          .select('*')
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);

      if (!showsRes.error && showsRes.data) setShows(showsRes.data as ShowItem[]);
      if (!rhythmsRes.error && rhythmsRes.data) setRhythms(rhythmsRes.data as RhythmItem[]);
      if (!repRes.error && repRes.data) setRepertoire(repRes.data as RepertoireItem[]);
      if (!mediaRes.error && mediaRes.data) setMediaItems(mediaRes.data as MediaVideoItem[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const tabs: Array<{ id: AdminTab; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'shows', label: 'Agenda de Shows', count: shows.length, icon: <Calendar className="w-4 h-4" /> },
    { id: 'rhythms', label: 'Ritmos & Estilos', count: rhythms.length, icon: <Music4 className="w-4 h-4" /> },
    { id: 'repertoire', label: 'Repertório', count: repertoire.length, icon: <Disc3 className="w-4 h-4" /> },
    { id: 'videos', label: 'Vídeos & Mídia', count: mediaItems.length, icon: <Video className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-storm-950 text-slate-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-storm-950/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl p-0.5 bg-gradient-to-tr from-storm-cyan via-purple-500 to-amber-400">
              <img
                src="/images/Logo_Stormprojekt.jpg"
                alt="Storm Projekt"
                className="w-full h-full object-cover rounded-[10px]"
              />
            </div>
            <div>
              <div className="font-display font-black text-lg text-white flex items-center gap-1.5 leading-none">
                STORM <span className="text-cyan-400">PROJEKT</span>
                <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                <span className="ml-1 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-accent uppercase tracking-wider">
                  Admin
                </span>
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Conectado como {adminEmail}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={loadAll}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-colors"
              title="Recarregar dados do banco"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Atualizar</span>
            </button>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors"
            >
              <span>Ver Site Público</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={onLogout}
              className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-xs font-semibold text-rose-300 flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Tabs Navigation */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`p-4 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  active
                    ? 'bg-gradient-to-br from-cyan-950/80 to-storm-900 border-cyan-400 text-white shadow-lg shadow-cyan-950/40'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className={active ? 'text-cyan-400' : 'text-slate-400'}>{tab.icon}</span>
                  <span className="font-bold text-xs sm:text-sm">{tab.label}</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                    active ? 'bg-cyan-400 text-storm-950' : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        {loading && shows.length === 0 && rhythms.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-7 h-7 text-cyan-400 animate-spin" />
            <span className="text-xs uppercase font-accent tracking-widest">
              Carregando painel administrativo...
            </span>
          </div>
        ) : (
          <>
            {activeTab === 'shows' && <ShowsManager shows={shows} onChanged={loadAll} />}
            {activeTab === 'rhythms' && <RhythmsManager rhythms={rhythms} onChanged={loadAll} />}
            {activeTab === 'repertoire' && (
              <RepertoireManager repertoire={repertoire} onChanged={loadAll} />
            )}
            {activeTab === 'videos' && (
              <VideosManager mediaItems={mediaItems} onChanged={loadAll} />
            )}
          </>
        )}
      </main>
    </div>
  );
};
