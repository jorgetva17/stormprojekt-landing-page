import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  ShowItem,
  RhythmItem,
  RepertoireItem,
  MediaVideoItem,
} from '../types/content';
import {
  DEFAULT_SHOWS,
  DEFAULT_RHYTHMS,
  DEFAULT_REPERTOIRE,
  DEFAULT_MEDIA,
} from '../data/defaultData';

interface BandDataContextValue {
  shows: ShowItem[];
  rhythms: RhythmItem[];
  repertoire: RepertoireItem[];
  mediaItems: MediaVideoItem[];
  loading: boolean;
  isLiveDatabase: boolean;
  refreshData: () => Promise<void>;
}

const BandDataContext = createContext<BandDataContextValue>({
  shows: DEFAULT_SHOWS,
  rhythms: DEFAULT_RHYTHMS,
  repertoire: DEFAULT_REPERTOIRE,
  mediaItems: DEFAULT_MEDIA,
  loading: false,
  isLiveDatabase: false,
  refreshData: async () => {},
});

export const BandDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [shows, setShows] = useState<ShowItem[]>(DEFAULT_SHOWS);
  const [rhythms, setRhythms] = useState<RhythmItem[]>(DEFAULT_RHYTHMS);
  const [repertoire, setRepertoire] = useState<RepertoireItem[]>(DEFAULT_REPERTOIRE);
  const [mediaItems, setMediaItems] = useState<MediaVideoItem[]>(DEFAULT_MEDIA);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [isLiveDatabase, setIsLiveDatabase] = useState<boolean>(false);

  const refreshData = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setIsLiveDatabase(false);
      setLoading(false);
      return;
    }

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

      let anySucceeded = false;

      if (!showsRes.error && showsRes.data) {
        anySucceeded = true;
        setShows(showsRes.data as ShowItem[]);
      }
      if (!rhythmsRes.error && rhythmsRes.data) {
        anySucceeded = true;
        setRhythms(rhythmsRes.data as RhythmItem[]);
      }
      if (!repRes.error && repRes.data) {
        anySucceeded = true;
        setRepertoire(repRes.data as RepertoireItem[]);
      }
      if (!mediaRes.error && mediaRes.data) {
        anySucceeded = true;
        setMediaItems(mediaRes.data as MediaVideoItem[]);
      }

      setIsLiveDatabase(anySucceeded);
    } catch (err) {
      console.error('Erro ao carregar dados do Supabase:', err);
      setIsLiveDatabase(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return (
    <BandDataContext.Provider
      value={{
        shows,
        rhythms,
        repertoire,
        mediaItems,
        loading,
        isLiveDatabase,
        refreshData,
      }}
    >
      {children}
    </BandDataContext.Provider>
  );
};

export const useBandData = () => useContext(BandDataContext);
