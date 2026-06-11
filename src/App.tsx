import { useState, useEffect, useMemo } from "react";
import { Channel } from "./types";
import { DEFAULT_CHANNELS } from "./data";
import Header from "./components/Header";
import VideoPlayer from "./components/VideoPlayer";
import ChannelGrid from "./components/ChannelGrid";
import { Cpu, Heart, AlertCircle, Tv, Sparkles, Zap } from "lucide-react";

export default function App() {
  // --- CORE STATE ---
  const [channels, setChannels] = useState<Channel[]>(DEFAULT_CHANNELS);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [searchVal, setSearchVal] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isGridLoading, setIsGridLoading] = useState<boolean>(false);

  // --- INITIAL ROSTER DEPLOYMENT ---
  useEffect(() => {
    // 1. Load favorites from LocalStorage
    const savedFavorites = localStorage.getItem("NATIONALIST_TV_FAVORITES");
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (e) {
        console.error("Failed parsing favorites local storage data:", e);
      }
    }

    // 2. Set default playable channel on startup
    if (DEFAULT_CHANNELS.length > 0) {
      setActiveChannel(DEFAULT_CHANNELS[0]);
    }
  }, []);

  // Sync favorites back to localStorage
  const handleToggleFavorite = (id: string) => {
    let nextFavorites: string[] = [];
    if (favorites.includes(id)) {
      nextFavorites = favorites.filter(favId => favId !== id);
    } else {
      nextFavorites = [...favorites, id];
    }
    setFavorites(nextFavorites);
    localStorage.setItem("NATIONALIST_TV_FAVORITES", JSON.stringify(nextFavorites));
  };

  // --- SEARCH AND CATEGORY FILTERING ENGINE ---
  const filteredChannels = useMemo(() => {
    return channels.filter((chan) => {
      // 1. Filtering by search query matches
      const query = searchVal.trim().toLowerCase();
      const matchesSearch = query === "" || 
        chan.name.toLowerCase().includes(query) ||
        (chan.country && chan.country.toLowerCase().includes(query)) ||
        (chan.language && chan.language.toLowerCase().includes(query)) ||
        (chan.category && chan.category.toLowerCase().includes(query));

      if (!matchesSearch) return false;

      // 2. Filtering by active category selection
      if (activeCategory === "All") return true;
      if (activeCategory === "Favorites") {
        return favorites.includes(chan.id);
      }
      return chan.category.toLowerCase() === activeCategory.toLowerCase();
    });
  }, [channels, searchVal, activeCategory, favorites]);

  // --- PREVIOUS / NEXT CHANNEL NAVIGATION DIAL ---
  const handlePrevChannel = () => {
    if (filteredChannels.length === 0 || !activeChannel) return;
    const currentIndex = filteredChannels.findIndex(c => c.id === activeChannel.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = filteredChannels.length - 1; // loop backwards to end
    }
    setActiveChannel(filteredChannels[prevIndex]);
  };

  const handleNextChannel = () => {
    if (filteredChannels.length === 0 || !activeChannel) return;
    const currentIndex = filteredChannels.findIndex(c => c.id === activeChannel.id);
    let nextIndex = currentIndex + 1;
    if (nextIndex >= filteredChannels.length) {
      nextIndex = 0; // wrap-around back to first
    }
    setActiveChannel(filteredChannels[nextIndex]);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col antialiased">
      
      {/* Dynamic Nationalist TV Glow Orb (Top background accent) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent blur-xl pointer-events-none z-0"></div>

      {/* Outer Wrapper */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col flex-1 gap-8 relative z-10">
        
        {/* APP BRAND HEADER & DIALS CONTROL DECK */}
        <Header
          onSearchChange={setSearchVal}
          searchVal={searchVal}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          favoritesCount={favorites.length}
          totalCount={channels.length}
        />

        {/* CINEMATIC STAGE LAYOUT */}
        <section className="w-full max-w-5xl mx-auto aspect-video min-h-[300px] lg:min-h-[500px]" id="aura-iptv-cockpit-stage">
          <VideoPlayer
            channel={activeChannel}
            onPrev={handlePrevChannel}
            onNext={handleNextChannel}
          />
        </section>

        {/* SEPARATOR ACCENT BULLET */}
        <div className="w-full h-px bg-stone-900 border-t border-stone-900/60 my-2"></div>

        {/* DOUBLE COLUMN ACTIONS LAYOUT (Roster Grid + Playlist Importer) */}
        <section className="flex flex-col xl:flex-row gap-8 items-start w-full" id="aura-inventory-grid-stage">
          
          {/* Left Side: Channel Roster Cards list */}
          <div className="flex-1 w-full space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></div>
                <h2 className="text-md font-bold uppercase tracking-wide text-stone-100 font-sans flex items-center gap-1.5">
                  <Tv className="w-4 h-4 text-emerald-400" /> Channel Roster
                </h2>
                <span className="text-xs bg-stone-900 text-stone-500 px-2 py-0.5 border border-stone-850 rounded font-mono font-semibold">
                  Filtered: {filteredChannels.length}
                </span>
              </div>
              
              {activeCategory !== "All" && (
                <button
                  onClick={() => setActiveCategory("All")}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium font-sans flex items-center gap-1 transition-colors"
                >
                  Reset Active Filters
                </button>
              )}
            </div>

            {/* Grid list viewer */}
            <ChannelGrid
              channels={filteredChannels}
              activeChannel={activeChannel}
              onSelectChannel={setActiveChannel}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              isLoading={isGridLoading}
            />
          </div>

          {/* Right Side: Quick Action status sidebar */}
          <div className="w-full xl:w-96 shrink-0 space-y-6">

            {/* Stream Status Log */}
            <div className="bg-stone-950/60 border border-stone-900 rounded-2xl p-5 space-y-3 shadow-md font-mono text-[11px] text-stone-400">
              <div className="flex items-center justify-between border-b border-stone-900 pb-2 mb-1.5 text-stone-300 font-bold font-sans">
                <span className="flex items-center gap-1.5 uppercase font-sans tracking-wide text-xs">
                  <Cpu className="w-3.5 h-3.5 text-emerald-500" /> Stream Engine Logs
                </span>
                <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-400 rounded">DECODER: ACTIVE</span>
              </div>
              <div className="flex justify-between">
                <span>Direct Feed Streams:</span>
                <span className="text-stone-300 text-right">{DEFAULT_CHANNELS.length} (Verified)</span>
              </div>
              <div className="flex justify-between">
                <span>CORS Fallback Proxy:</span>
                <span className="text-amber-500 text-right font-semibold">Ready (Hls.js Worker)</span>
              </div>
            </div>
          </div>

        </section>

      </div>

      {/* Carbon Footer */}
      <footer className="bg-stone-950 border-t border-stone-900/80 mt-12 py-6 text-center text-xs text-stone-600 font-sans tracking-wide">
        <p>© 2026 Nationalist TV Player. Recreated from the custom CriticX Player architecture.</p>
        <p className="mt-1 font-mono text-[10px] text-stone-700">Equipped with Low-Latency HLS.js streaming pipelines | All Feeds Sourced and Synchronized Internally</p>
      </footer>

    </div>
  );
}
