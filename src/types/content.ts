export interface ShowItem {
  id: string;
  event_date: string; // YYYY-MM-DD
  title: string;
  venue: string;
  city: string;
  type: 'Público' | 'Privado (Fechado)';
  status: 'Confirmado' | 'Ingressos Abertos' | 'Data Fechada' | 'Realizado';
  ticket_or_info_url?: string | null;
  created_at?: string;
}

export interface RhythmItem {
  id: string;
  slug: string;
  name: string;
  badge: string;
  icon: string;
  gradient: string;
  description: string;
  artists_influences: string[];
  ideal_for: string[];
  sort_order: number;
  created_at?: string;
}

export interface RepertoireItem {
  id: string;
  title: string;
  artist: string;
  genre: string;
  highlight: boolean;
  spotify_url?: string | null;
  created_at?: string;
}

export type MediaSourceType = 'upload' | 'youtube' | 'instagram' | 'external';

export interface MediaVideoItem {
  id: string;
  type: 'video' | 'photo';
  source_type: MediaSourceType;
  title: string;
  category: string;
  caption: string;
  media_url: string;
  thumbnail_url?: string | null;
  storage_path?: string | null;
  event_date?: string | null;
  tag: string;
  image_bg: string;
  likes: string;
  comments: string;
  sort_order: number;
  created_at?: string;
}

const MONTH_ABBR = [
  'JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN',
  'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ',
];

export function formatShowDateParts(isoDate: string): {
  day: string;
  month: string;
  year: string;
} {
  const parts = isoDate.split('-');
  if (parts.length !== 3) {
    return { day: '--', month: '---', year: '----' };
  }
  const [year, monthStr, day] = parts;
  const monthIdx = Math.max(0, Math.min(11, parseInt(monthStr, 10) - 1));
  return {
    day: day.padStart(2, '0'),
    month: MONTH_ABBR[monthIdx] || '---',
    year,
  };
}

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
}

export function detectMediaSourceType(url: string): MediaSourceType {
  const lower = url.toLowerCase();
  if (extractYouTubeId(url)) return 'youtube';
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'instagram';
  if (lower.match(/\.(mp4|webm|mov|m4v)(\?.*)?$/)) return 'upload';
  return 'external';
}
