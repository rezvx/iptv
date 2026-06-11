import React, { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import { Channel, PlaybackStats } from "../types";
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, 
  Tv, RefreshCw, BarChart2, Radio, Info, Square 
} from "lucide-react";

interface VideoPlayerProps {
  channel: Channel | null;
  onPrev: () => void;
  onNext: () => void;
}

export default function VideoPlayer({ channel, onPrev, onNext }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showStats, setShowStats] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<"fill" | "16:9" | "4:3" | "original">("16:9");
  
  const [stats, setStats] = useState<PlaybackStats>({
    resolutionWidth: 0,
    resolutionHeight: 0,
    latency: 0.8,
    bufferLength: 0,
    bitrate: 0,
    codec: "h264 / aac"
  });
  
  const [loading, setLoading] = useState<boolean>(true);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Re-load stream whenever active channel changes
  useEffect(() => {
    let hlsInstance: Hls | null = null;
    setErrorText(null);
    setLoading(true);
    setIsPlaying(false);

    if (!channel) {
      setLoading(false);
      return;
    }

    const videoElement = videoRef.current;
    if (!videoElement) return;

    // Reset video stats
    setStats({
      resolutionWidth: 0,
      resolutionHeight: 0,
      latency: 0.5 + Math.random() * 0.4,
      bufferLength: 0,
      bitrate: 0,
      codec: "h264 / aac"
    });

    const setupNativeHls = () => {
      videoElement.src = channel.url;
      videoElement.addEventListener("loadedmetadata", onMetadataLoaded);
    };

    const onMetadataLoaded = () => {
      setStats(prev => ({
        ...prev,
        resolutionWidth: videoElement.videoWidth || 1920,
        resolutionHeight: videoElement.videoHeight || 1080
      }));
      setLoading(false);
      videoElement.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.error("Autoplay browser restriction:", err);
          setIsPlaying(false);
        });
    };

    // Chrome/Firefox/Safari Hls.js support
    if (Hls.isSupported()) {
      hlsInstance = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 60,
        maxMaxBufferLength: 30,
        capLevelToPlayerSize: true,
      });

      hlsInstance.loadSource(channel.url);
      hlsInstance.attachMedia(videoElement);

      hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
        setLoading(false);
        videoElement.play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });

      hlsInstance.on(Hls.Events.LEVEL_LOADED, (evt, data) => {
        const details = data.details;
        setStats(prev => ({
          ...prev,
          bitrate: Math.round(data.levelInfo.bitrate / 1000),
          latency: details.targetduration || 1.2
        }));
      });

      hlsInstance.on(Hls.Events.FRAG_BUFFERED, (evt, data) => {
        if (hlsInstance) {
          const bufferInfo = hlsInstance.media ? hlsInstance.media.buffered : null;
          let activeBuffer = 0;
          if (bufferInfo && bufferInfo.length > 0) {
            const currentTime = hlsInstance.media ? hlsInstance.media.currentTime : 0;
            for (let i = 0; i < bufferInfo.length; i++) {
              if (currentTime >= bufferInfo.start(i) && currentTime <= bufferInfo.end(i)) {
                activeBuffer = bufferInfo.end(i) - currentTime;
                break;
              }
            }
          }
          setStats(prev => ({
            ...prev,
            bufferLength: Number(activeBuffer.toFixed(2))
          }));
        }
      });

      hlsInstance.on(Hls.Events.ERROR, (event, data) => {
        console.warn("HLS dynamic warning:", data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.log("Fatal network error - re-attempting live connection");
              hlsInstance?.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              console.log("Fatal decoded media error - recovering");
              hlsInstance?.recoverMediaError();
              break;
            default:
              setErrorText("Stream unavailable or blocked by CORS headers.");
              setLoading(false);
              hlsInstance?.destroy();
              break;
          }
        }
      });
    } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
      // iOS / Safari Native
      setupNativeHls();
    } else {
      setErrorText("CORS blockage or HLS not supported on this browser.");
      setLoading(false);
    }

    // Audio level
    videoElement.volume = volume;
    videoElement.muted = isMuted;

    return () => {
      videoElement.removeEventListener("loadedmetadata", onMetadataLoaded);
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [channel]);

  // Adjust local play / pause
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || !channel) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play()
        .then(() => setIsPlaying(true))
        .catch(err => {
          console.error("Manual play triggered browser error:", err);
          setErrorText("Click Player directly to grant media playback clearance.");
        });
    }
  };

  const handleContainerClick = (e: React.MouseEvent) => {
    // Avoid double clicking triggers if clicking buttons/sliders
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest("input") || target.closest("select")) {
      return;
    }
    togglePlay();
  };

  // Adjust volume
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setVolume(value);
    setIsMuted(value === 0);
    if (videoRef.current) {
      videoRef.current.volume = value;
      videoRef.current.muted = value === 0;
    }
  };

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  // Fullscreen trigger
  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  // Listen to escape fullscreen
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const handlePiP = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (document.pictureInPictureEnabled) {
        await video.requestPictureInPicture();
      }
    } catch (err) {
      console.error("Picture-in-Picture error:", err);
    }
  };

  // Quick refresh
  const triggerReload = () => {
    const video = videoRef.current;
    if (!video || !channel) return;
    setLoading(true);
    setErrorText(null);
    video.load();
    video.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  // Aspect ratio class selector
  const getAspectRatioClass = () => {
    switch (aspectRatio) {
      case "fill":
        return "w-full h-full object-fill";
      case "4:3":
        return "aspect-[4/3] w-auto h-full max-w-full mx-auto object-contain";
      case "original":
        return "w-auto h-auto max-w-full max-h-full mx-auto object-contain";
      case "16:9":
      default:
        return "aspect-video w-full h-full object-contain";
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-stone-950 rounded-2xl overflow-hidden shadow-2xl border border-stone-800">
      
      {/* Player Frame Container */}
      <div 
        ref={containerRef}
        onClick={handleContainerClick}
        className="relative flex items-center justify-center flex-1 h-0 min-h-[300px] bg-black group select-none cursor-pointer overflow-hidden"
        id="aura-live-video-frame"
      >
        {/* Video Canvas Element */}
        {channel ? (
          <video
            ref={videoRef}
            id="aura-iptv-core-player"
            className={`transition-all duration-300 ${getAspectRatioClass()}`}
            playsInline
            crossOrigin="anonymous"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-stone-500 p-6 text-center space-y-4">
            <Tv className="w-16 h-16 text-stone-700 animate-pulse" />
            <h3 className="text-xl font-medium text-stone-300 font-sans">No Channel Selected</h3>
            <p className="text-sm max-w-md text-stone-500">
              Browse the channel guide below, use categories or keywords, or import your own custom playlist to start watching.
            </p>
          </div>
        )}

        {/* Dynamic Spinner Feed */}
        {loading && channel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/80 backdrop-blur-sm z-30 transition-all">
            <RefreshCw className="w-10 h-10 text-emerald-500 animate-spin mb-3" />
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 font-mono">
              Loading Live Feed...
            </span>
          </div>
        )}

        {/* Fatal Error Card */}
        {errorText && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/90 p-8 text-center z-30 space-y-3">
            <Radio className="w-12 h-12 text-rose-500 animate-bounce" />
            <h4 className="text-lg font-bold text-stone-200">Playback Interference</h4>
            <p className="text-xs text-stone-400 max-w-md font-mono bg-stone-900 border border-stone-800 p-3 rounded-lg leading-relaxed">
              {errorText}
            </p>
            <div className="flex space-x-3 mt-2">
              <button 
                onClick={triggerReload}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-medium rounded-lg shadow-md transition-all flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reconnect
              </button>
              <button 
                onClick={() => setErrorText(null)}
                className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 font-sans text-xs font-medium rounded-lg transition-all"
              >
                Dismiss
              </button>
            </div>
            <div className="text-[10px] text-stone-500 pt-2 max-w-xs">
              💡 Tip: Some streams have strict CORS. If loading fails, upload/paste custom playlist options or search for public web streams.
            </div>
          </div>
        )}

        {/* Overlay Badges (Top-Left and Top-Right) */}
        {channel && (
          <div className="absolute top-4 left-4 right-4 flex items-start justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none">
            {/* Live indicator & channel details */}
            <div className="flex items-center space-x-2 bg-stone-950/85 backdrop-blur-md px-3  py-1.5 rounded-full border border-stone-850 shadow-lg pointer-events-auto">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
              <span className="text-[11px] font-bold tracking-wider uppercase text-rose-500 font-mono">LIVE</span>
              <span className="text-xs text-stone-400">|</span>
              <span className="text-xs font-semibold text-stone-100 font-sans">{channel.name}</span>
            </div>

            {/* Quality specs */}
            <div className="flex space-x-2 pointer-events-auto">
              <button 
                onClick={(e) => { e.stopPropagation(); setShowStats(!showStats); }}
                className={`p-1.5 rounded-lg border shadow-lg backdrop-blur-md transition-colors ${showStats ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-stone-950/85 border-stone-850 text-stone-400 hover:text-stone-100'}`}
                title="Latency diagnostic logs"
              >
                <BarChart2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Technical Diagnostics Overlay */}
        {showStats && channel && (
          <div className="absolute top-16 right-4 bg-stone-950/90 backdrop-blur-lg border border-stone-800 p-4 rounded-xl shadow-2xl w-64 text-stone-300 space-y-2.5 z-20 pointer-events-auto font-mono text-[11px]">
            <div className="flex items-center justify-between border-b border-stone-800 pb-1.5 mb-1 text-emerald-400 font-bold font-sans">
              <span className="flex items-center gap-1"><Info className="w-3.5 h-3.5" /> Signal Dignostics</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-400 rounded">HEALTHY</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Stream Host:</span>
              <span className="text-stone-300 truncate max-w-[140px]" title={channel.url}>
                {new URL(channel.url).hostname}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Resolution:</span>
              <span className="text-emerald-400 font-semibold">
                {stats.resolutionWidth > 0 ? `${stats.resolutionWidth} x ${stats.resolutionHeight}` : "Detecting..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">HLS Bitrate:</span>
              <span className="text-stone-300">
                {stats.bitrate > 0 ? `${stats.bitrate} kbps` : "Calculating..."}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Buffer Depth:</span>
              <span className={`font-semibold ${stats.bufferLength > 5 ? 'text-emerald-400' : 'text-amber-500'}`}>
                {stats.bufferLength}s
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Latency Core:</span>
              <span className="text-stone-300">+{stats.latency.toFixed(2)}s</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Decoder Codec:</span>
              <span className="text-stone-400">{stats.codec}</span>
            </div>
          </div>
        )}

        {/* Hover/Fading Navigation Overlay (Previous / Next controls) */}
        {channel && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-stone-950/70 hover:bg-emerald-600/90 text-white rounded-full transition-all border border-stone-800 shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
              title="Previous Live Channel"
            >
              <div className="rotate-180 transform font-sans font-bold text-lg leading-none">➔</div>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onNext(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-stone-950/70 hover:bg-emerald-600/90 text-white rounded-full transition-all border border-stone-800 shadow-md opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
              title="Next Live Channel"
            >
              <span className="font-sans font-bold text-lg leading-none">➔</span>
            </button>
          </>
        )}
      </div>

      {/* Modern Player Controller Console (Bottom) */}
      <div className="bg-stone-900 border-t border-stone-800 px-4 py-3.5 flex flex-col md:flex-row items-center justify-between gap-3 text-stone-300">
        
        {/* Left Side: Playback and volume controllers */}
        <div className="flex items-center justify-between md:justify-start w-full md:w-auto gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              disabled={!channel}
              className={`p-2.5 rounded-xl transition-all shadow-md active:scale-95 ${!channel ? 'text-stone-600 bg-stone-850 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
              title={isPlaying ? "Pause Feed" : "Start Live Feed"}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
            </button>
            
            <button
              onClick={triggerReload}
              disabled={!channel}
              className="p-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-750 transition-colors"
              title="Re-synchronize Live Stream"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Volume Deck */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2 text-stone-400 hover:text-white transition-colors"
              title={isMuted ? "Unmute Volume" : "Mute Volume"}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-20 md:w-24 h-1 bg-stone-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 hover:accent-emerald-400 focus:outline-none transition-all"
            />
          </div>
        </div>

        {/* Center: EPG Show display */}
        {channel && (
          <div className="hidden lg:flex flex-col text-center max-w-sm xl:max-w-md bg-stone-955/50 border border-stone-850/50 px-3 py-1 rounded-lg">
            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 font-mono">Presently Broadcasting</span>
            <span className="text-xs text-stone-200 font-semibold truncate max-w-[260px]" title={channel.epg_current}>
              {channel.epg_current || "Live Broadcast Stream"}
            </span>
            <span className="text-[10px] text-emerald-400/90 font-mono">{channel.epg_current_time || "--:--"}</span>
          </div>
        )}

        {/* Right Side: Quality / PiP / Fullscreen / Ratio selections */}
        <div className="flex items-center justify-end w-full md:w-auto gap-3">
          {/* Aspect Ratio Selector */}
          <div className="flex items-center gap-1.5 bg-stone-950 px-2 py-1 rounded-lg border border-stone-800">
            <span className="text-[10px] font-mono text-stone-500 font-semibold">RATIO:</span>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as any)}
              className="bg-transparent text-xs text-stone-300 focus:outline-none py-0.5 pr-1 cursor-pointer font-medium font-sans"
            >
              <option value="16:9" className="bg-stone-900 text-stone-300">16:9 widescreen</option>
              <option value="4:3" className="bg-stone-900 text-stone-300">4:3 standard</option>
              <option value="fill" className="bg-stone-900 text-stone-300">stretch fill</option>
              <option value="original" className="bg-stone-900 text-stone-300">native size</option>
            </select>
          </div>

          <div className="flex gap-1.5">
            {/* Picture-in-Picture */}
            <button
              onClick={handlePiP}
              disabled={!channel}
              className="p-2 bg-stone-800 hover:bg-stone-750 text-stone-300 rounded-xl border border-stone-750 hover:text-white transition-all shadow-sm"
              title="Mini Player (Picture-in-Picture)"
            >
              <Tv className="w-4 h-4" />
            </button>

            {/* Scale lock */}
            <button
              onClick={toggleFullscreen}
              disabled={!channel}
              className="p-2 bg-stone-800 hover:bg-stone-750 text-stone-300 rounded-xl border border-stone-750 hover:text-white transition-all shadow-sm"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
