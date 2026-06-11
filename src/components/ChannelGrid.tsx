import React from "react";
import { Channel } from "../types";
import { Heart, Globe, MessageSquare, Play, Sparkles } from "lucide-react";

interface ChannelGridProps {
  channels: Channel[];
  activeChannel: Channel | null;
  onSelectChannel: (channel: Channel) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  isLoading: boolean;
}

export default function ChannelGrid({
  channels,
  activeChannel,
  onSelectChannel,
  favorites,
  onToggleFavorite,
  isLoading
}: ChannelGridProps) {

  const handleFavClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onToggleFavorite(id);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 py-6" id="aura-grid-loading">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="bg-stone-900 border border-stone-850 h-36 rounded-2xl p-4 flex flex-col justify-between animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-stone-850 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 bg-stone-850 rounded w-2/3" />
                <div className="h-3 bg-stone-850 rounded w-1/2" />
              </div>
            </div>
            <div className="flex-1 mt-3 space-y-2">
              <div className="h-2.5 bg-stone-850 rounded w-full" />
              <div className="h-2 bg-stone-850 rounded w-4/5" />
            </div>
            <div className="h-5 bg-stone-850 rounded mt-2 w-1/4" />
          </div>
        ))}
      </div>
    );
  }

  if (channels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-500 text-center space-y-3" id="aura-grid-empty">
        <Sparkles className="w-12 h-12 text-stone-700 animate-bounce" />
        <h4 className="text-lg font-bold text-stone-300">No Channels Located</h4>
        <p className="text-sm max-w-sm text-stone-500">
          Try relaxing your search terms, choosing another categories folder, or importing a custom M3U playlist file.
        </p>
      </div>
    );
  }

  return (
    <div 
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 py-4" 
      id="aura-channel-grid-container"
    >
      {channels.map((chan) => {
        const isSelected = activeChannel?.id === chan.id;
        const isFav = favorites.includes(chan.id);

        return (
          <div
            key={chan.id}
            id={`channel-card-${chan.id}`}
            onClick={() => onSelectChannel(chan)}
            className={`group relative flex flex-col justify-between bg-stone-900 hover:bg-stone-850/80 rounded-2xl p-4 cursor-pointer border transition-all duration-300 hover:scale-[1.01] hover:shadow-xl text-stone-300 ${
              isSelected 
                ? "border-emerald-500 ring-1 ring-emerald-500/30 bg-stone-950/40" 
                : "border-stone-800"
            }`}
          >
            {/* Top row: Avatar, name, indicators */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {/* Logo with Unsplash Fallback */}
                <div className="relative w-12 h-12 rounded-xl border border-stone-800 overflow-hidden bg-stone-950 flex items-center justify-center shrink-0">
                  {chan.logoUrl ? (
                    <img
                      src={chan.logoUrl}
                      alt={chan.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                      onError={(e) => {
                        // Fallback icon generator if Unsplash or remote images are dead
                        (e.target as HTMLImageElement).src = `https://images.unsplash.com/photo-1598257006458-087169a1f08d?w=128&auto=format&fit=crop&q=60`;
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-stone-950 to-stone-850 font-bold font-mono text-[11px] text-emerald-500 flex items-center justify-center">
                      {chan.name.slice(0, 3).toUpperCase()}
                    </div>
                  )}
                  
                  {/* Select status mask */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-emerald-950/60 flex items-center justify-center">
                      <Play className="w-4 h-4 fill-emerald-500 text-emerald-500 animate-pulse" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col min-w-0">
                  <h3 className="text-sm font-semibold text-stone-100 group-hover:text-white truncate max-w-[120px] transition-colors font-sans" title={chan.name}>
                    {chan.name}
                  </h3>
                  <p className="text-[10px] text-stone-500 font-medium font-mono uppercase mt-0.5">
                    {chan.category}
                  </p>
                </div>
              </div>

              {/* Favorites trigger */}
              <button
                type="button"
                onClick={(e) => handleFavClick(e, chan.id)}
                className={`p-1.5 rounded-lg border transition-colors ${
                  isFav 
                    ? "bg-rose-950/40 border-rose-900/30 text-rose-500" 
                    : "bg-stone-950/60 border-stone-850 text-stone-500 hover:text-rose-400 hover:bg-stone-850"
                }`}
                title={isFav ? "Remove from Favorites" : "Mark as Favorite"}
              >
                <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-rose-500" : ""}`} />
              </button>
            </div>

            {/* Middle part: Simulated EPG Scheduling */}
            <div className="mt-4 border-t border-stone-800/60 pt-3 flex flex-col space-y-1.5 flex-1 select-none">
              <div className="flex items-start gap-1.5">
                <span className="text-[10px] bg-stone-950 px-1 py-0.5 rounded font-mono text-stone-500 mt-0.5 uppercase shrink-0">Now:</span>
                <span className="text-xs text-stone-300 font-medium truncate max-w-[170px]" title={chan.epg_current || "Live Streaming Broadcast"}>
                  {chan.epg_current || "Live Broadcast Feed"}
                </span>
              </div>
              
              <div className="flex items-start gap-1.5 opacity-60">
                <span className="text-[10px] bg-stone-950 px-1 py-0.5 rounded font-mono text-stone-600 mt-0.5 uppercase shrink-0">Next:</span>
                <span className="text-xs text-stone-400 truncate max-w-[175px]" title={chan.epg_next || "Scheduled Program Incoming"}>
                  {chan.epg_next || "Scheduled Updates"}
                </span>
              </div>
            </div>

            {/* Bottom Row: badges (Language, Country) */}
            <div className="flex items-center justify-between gap-2 mt-4 pt-2.5 border-t border-stone-850 text-[10px] font-mono text-stone-500">
              
              {/* Country Badge */}
              <div className="flex items-center gap-1 max-w-[90px] truncate" title={chan.country || "Global"}>
                <Globe className="w-3 h-3 text-stone-650 shrink-0" />
                <span className="truncate">{chan.country || "Global"}</span>
              </div>

              {/* Equalizer animation for playing channels, or Language badge */}
              {isSelected ? (
                <div className="flex items-end gap-0.5 h-3 mr-1" title="Tuned in & decoding">
                  <span className="w-1 bg-emerald-500 rounded-full animate-bounce h-2.5" style={{ animationDelay: '0.1s', animationDuration: '0.6s' }}></span>
                  <span className="w-1 bg-emerald-500 rounded-full animate-bounce h-3" style={{ animationDelay: '0.3s', animationDuration: '0.9s' }}></span>
                  <span className="w-1 bg-emerald-500 rounded-full animate-bounce h-2" style={{ animationDelay: '0.2s', animationDuration: '0.7s' }}></span>
                </div>
              ) : (
                <div className="flex items-center gap-1 max-w-[90px] truncate" title={chan.language || "English"}>
                  <MessageSquare className="w-3 h-3 text-stone-650 shrink-0" />
                  <span className="truncate">{chan.language || "English"}</span>
                </div>
              )}

            </div>

          </div>
        );
      })}
    </div>
  );
}
