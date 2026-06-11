export interface Channel {
  id: string;
  name: string;
  url: string;
  logoUrl?: string;
  category: string;
  country?: string;
  language?: string;
  isFavorite?: boolean;
  epg_current?: string;
  epg_next?: string;
  epg_current_time?: string;
  epg_next_time?: string;
}

export interface PlaybackStats {
  resolutionWidth: number;
  resolutionHeight: number;
  latency: number; // in seconds
  bufferLength: number; // in seconds
  bitrate: number; // in kbps
  codec?: string;
}

export interface M3UGroup {
  name: string;
  channels: Channel[];
}
