import { useEffect, useState } from "react";
import { CATEGORIES } from "../data";
import { Search, Radio, Wifi, Heart, FolderOpen, Calendar } from "lucide-react";

interface HeaderProps {
  onSearchChange: (val: string) => void;
  searchVal: string;
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  favoritesCount: number;
  totalCount: number;
}

export default function Header({
  onSearchChange,
  searchVal,
  activeCategory,
  onCategoryChange,
  favoritesCount,
  totalCount
}: HeaderProps) {
  const [time, setTime] = useState<string>("");

  // Keep a running live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="flex flex-col gap-6 justify-between w-full border-b border-stone-800 pb-6">
      
      {/* Branding and Stats Ring */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-600 text-white rounded-2xl shadow-lg shadow-emerald-950/40 relative group overflow-hidden">
            <Radio className="w-6 h-6 animate-pulse z-10 relative" id="nationalist-tv-logo-icon" />
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-600 to-teal-400 opacity-20 group-hover:scale-110 transition-transform"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-white font-sans uppercase">Nationalist TV</h1>
              <span className="text-[10px] px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-900 rounded-full font-mono font-bold tracking-widest uppercase">IPTV Core</span>
            </div>
            <p className="text-xs text-stone-400 font-sans mt-0.5">High-fidelity web streaming receiver & custom player.</p>
          </div>
        </div>

        {/* Dynamic Telemetries and Clock */}
        <div className="flex flex-wrap items-center gap-2 md:gap-3 text-stone-400">
          
          <div className="flex items-center gap-2 bg-stone-900 border border-stone-800 px-3 py-1.5 rounded-xl font-mono text-xs">
            <Calendar className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-stone-300 font-bold">{time || "Syncing..."}</span>
          </div>

          <div className="flex items-center gap-2 bg-stone-900 border border-stone-800 px-3 py-1.5 rounded-xl text-xs font-sans">
            <Wifi className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-stone-400">Status:</span>
            <span className="text-emerald-400 font-bold font-mono">ONLINE</span>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-900 border border-stone-800 px-2.5 py-1.5 rounded-xl text-xs font-sans">
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span className="text-stone-400">Favs:</span>
            <span className="text-rose-400 font-bold font-mono">{favoritesCount}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-stone-900 border border-stone-800 px-2.5 py-1.5 rounded-xl text-xs font-sans">
            <Radio className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-stone-400">Total Channels:</span>
            <span className="text-blue-400 font-bold font-mono">{totalCount}</span>
          </div>
        </div>

      </div>

      {/* Primary Action Row: Search Inputs and Category Tabs */}
      <div className="flex flex-col xl:flex-row justify-between gap-4 w-full">
        
        {/* Search Deck */}
        <div className="relative w-full xl:max-w-md" id="aura-search-container">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
          <input
            type="text"
            placeholder="Search channels by name, country, language..."
            value={searchVal}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-stone-900 text-stone-100 placeholder-stone-500 pl-10 pr-4 py-2.5 rounded-xl border border-stone-800 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-sm tracking-wide font-sans transition-all shadow-inner"
          />
          {searchVal && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 font-mono text-xs font-bold bg-stone-800 hover:bg-stone-750 p-1 rounded-md"
            >
              Clear
            </button>
          )}
        </div>

        {/* Dynamic Categories Filters */}
        <div className="flex-1 overflow-x-auto scrollbar-none" id="aura-categories">
          <div className="flex items-center gap-1.5 min-w-max py-1 pb-1 flex-wrap">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              let countInfo = "";
              if (cat === "Favorites") countInfo = ` (${favoritesCount})`;
              else if (cat === "All") countInfo = ` (${totalCount})`;

              return (
                <button
                  key={cat}
                  onClick={() => onCategoryChange(cat)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center font-sans tracking-wide cursor-pointer select-none border border-transparent ${
                    isActive
                      ? "bg-emerald-600/10 border-emerald-500/30 text-emerald-400 shadow-md scale-[1.02]"
                      : "bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-850"
                  }`}
                >
                  <span className="flex items-center gap-1">
                    {cat === "Favorites" && "⭐"}
                    {cat === "Sports" && "🏅"}
                    {cat === "News" && "📰"}
                    {cat === "South Asia" && "🇧🇩"}
                    {cat === "Movies" && "🍿"}
                    {cat === "Kids" && "👶"}
                    {cat === "Music" && "🎵"}
                    {cat}
                    {countInfo && <span className="font-mono text-[10px] opacity-70 ml-0.5">{countInfo}</span>}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

    </header>
  );
}
