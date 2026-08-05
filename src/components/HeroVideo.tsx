import React, { useState, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Settings, Film, Upload } from 'lucide-react';

interface HeroVideoProps {
  customVideoUrl?: string;
}

export const HeroVideo: React.FC<HeroVideoProps> = ({ customVideoUrl }) => {
  // High quality cinematic stock placeholder video (luxury aesthetic)
  const defaultVideo = 'https://assets.mixkit.co/videos/preview/mixkit-fashion-model-in-a-photoshoot-42880-large.mp4';
  
  const [videoSrc, setVideoSrc] = useState<string>(customVideoUrl || defaultVideo);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [tempUrlInput, setTempUrlInput] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempUrlInput.trim()) {
      setVideoSrc(tempUrlInput.trim());
      setShowSettings(false);
      setIsPlaying(true);
    }
  };

  return (
    <section className="relative w-full overflow-hidden bg-slate-950 group select-none">
      {/* Screen Wide Video Container (16:9 to ~85vh scale) */}
      <div className="relative w-full aspect-video max-h-[85vh] min-h-[380px] sm:min-h-[500px] flex items-center justify-center bg-black">
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {/* Subtle Luxury Film Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Placeholder Film Label Overlay */}
        <div className="absolute top-6 left-6 sm:top-8 sm:left-10 z-10 flex items-center gap-2.5 bg-black/40 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-white/90 text-xs font-mono tracking-widest uppercase">
          <Film className="w-3.5 h-3.5 text-[#88A8E8] animate-pulse" />
          <span>HERO FILM PLACEHOLDER</span>
        </div>

        {/* Quick Settings Button (For client to test video swapping) */}
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="absolute top-6 right-6 sm:top-8 sm:right-10 z-10 flex items-center gap-2 bg-black/40 hover:bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15 text-white/90 hover:text-white text-xs font-mono tracking-wider transition-all duration-200 cursor-pointer"
          title="Configure Video Source"
        >
          <Settings className="w-3.5 h-3.5 text-[#88A8E8]" />
          <span className="hidden sm:inline">Replace Video</span>
        </button>

        {/* Center Play Overlay when Paused */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute z-20 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/40 flex items-center justify-center text-white transition-all duration-300 transform hover:scale-105 cursor-pointer shadow-2xl"
            aria-label="Play video"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-white translate-x-0.5" />
          </button>
        )}

        {/* Bottom Video Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 z-10 flex items-center justify-between opacity-80 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-0.5" />}
            </button>

            <button
              onClick={toggleMute}
              className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <button
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Fullscreen"
          >
            <Maximize className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Replace Video URL Modal / Drawer */}
      {showSettings && (
        <div className="absolute inset-0 z-30 bg-slate-950/90 backdrop-blur-lg flex items-center justify-center p-6 transition-all duration-300">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-700/80 rounded-2xl p-6 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg tracking-wide text-[#88A8E8] flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Set Hero Video Source
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              You mentioned you will add your video later! Paste any direct MP4 link or video URL below to preview it instantly on the site.
            </p>
            <form onSubmit={handleApplyCustomUrl} className="space-y-3">
              <input
                type="url"
                placeholder="https://your-domain.com/your-film.mp4"
                value={tempUrlInput}
                onChange={(e) => setTempUrlInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#5881C8]"
              />
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setVideoSrc(defaultVideo);
                    setShowSettings(false);
                  }}
                  className="px-3.5 py-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Reset Default
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#5881C8] hover:bg-[#4A71B4] text-white rounded-lg text-xs font-medium cursor-pointer transition-colors"
                >
                  Apply Video
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
